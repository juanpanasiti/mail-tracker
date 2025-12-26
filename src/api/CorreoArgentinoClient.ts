import axios, { AxiosInstance } from 'axios';
import { Carrier } from './Carrier';
import { CAECommerceUpdateParams, UpdateResponse, TrackEvent } from '../types';

export class CorreoArgentinoClient extends Carrier<CAECommerceUpdateParams> {
    private client: AxiosInstance;

    constructor() {
        super('https://www.correoargentino.com.ar/sites/all/modules/custom/ca_forms/api/wsFacade.php');
        this.client = axios.create({
            baseURL: this.baseUrl,
            headers: {
                'Accept': 'text/html, */*; q=0.01',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
    }

    async updateTrack(params: CAECommerceUpdateParams): Promise<UpdateResponse> {
        const { tracking_code } = params;

        // The API expects 'action' and 'id' (tracking code)
        const body = new URLSearchParams();
        body.append('action', 'ecommerce');
        body.append('id', tracking_code);

        try {
            const response = await this.client.post('', body);
            const html = response.data;

            return this.parseResponse(html);
        } catch (error) {
            console.error('Error fetching CA data:', error);
            throw error;
        }
    }

    private parseResponse(html: string): UpdateResponse {
        const events: TrackEvent[] = [];

        // Regex to match row content
        // We look for the pattern: <td data-title="Fecha:">...</td>...<td data-title="Planta:">...</td>...
        const rowRegex = /<td\s+data-title="Fecha:">\s*(.*?)\s*<\/td>[\s\S]*?<td\s+data-title="Planta:">\s*(.*?)\s*<\/td>[\s\S]*?<td\s+data-title="Historia:">\s*(.*?)\s*<\/td>[\s\S]*?<td\s+data-title="Estado:">\s*(.*?)\s*<\/td>/gi;

        let match;
        while ((match = rowRegex.exec(html)) !== null) {
            const [_, date, plant, history, status] = match;
            if (date) {
                events.push({
                    date: date.trim(),
                    plant: plant.trim(),
                    history: history.trim(),
                    status: status.trim(),
                });
            }
        }

        if (events.length === 0) {
            // Fallback: Check if there is a generic error or empty table
            if (html.includes('Resultados de la consulta')) {
                // Maybe just no events yet but valid code
                throw new Error('No events found for this tracking code');
            }
            throw new Error('No tracking info found or invalid response');
        }

        const latestEvent = events[0];

        // Parse date to ISO string for sorting
        // Format: DD-MM-YYYY HH:mm
        let sortableDate = new Date().toISOString(); // Fallback
        try {
            const [day, month, yearTime] = latestEvent.date.split('-');
            const [year, time] = yearTime.split(' ');
            // "23-12-2025 12:57" -> "2025-12-23T12:57:00"
            sortableDate = `${year}-${month}-${day}T${time}:00`;
        } catch (e) {
            console.warn('Date parse error', e);
        }

        // Last status logic: Use 'history' if available, as 'status' seems empty in sample
        const lastSummary = latestEvent.history || latestEvent.status || 'Unknown Status';

        return {
            last_status: lastSummary,
            last_track: JSON.stringify(events),
            last_track_datetime: sortableDate,
        };
    }
}
