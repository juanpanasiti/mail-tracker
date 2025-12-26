import axios, { AxiosInstance } from 'axios';
import { Carrier } from './Carrier';
import { BaseUpdateParams, UpdateResponse, TrackEvent } from '../types';

export abstract class BaseCorreoArgentinoClient extends Carrier<BaseUpdateParams> {
    protected client: AxiosInstance;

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

    protected async post(body: URLSearchParams): Promise<UpdateResponse> {
        try {
            const response = await this.client.post('', body);
            const html = response.data;
            return this.parseResponse(html);
        } catch (error) {
            console.error('Error fetching CA data:', error);
            throw error;
        }
    }

    protected parseResponse(html: string): UpdateResponse {
        const events: TrackEvent[] = [];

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
            if (html.includes('Resultados de la consulta')) {
                throw new Error('No events found for this tracking code');
            }
            throw new Error('No tracking info found or invalid response');
        }

        const latestEvent = events[0];

        // "23-12-2025 12:57" -> "2025-12-23T12:57:00"
        let sortableDate = new Date().toISOString();
        try {
            const [day, month, yearTime] = latestEvent.date.split('-');
            const [year, time] = yearTime.split(' ');
            sortableDate = `${year}-${month}-${day}T${time}:00`;
        } catch (e) {
            console.warn('Date parse error', e);
        }

        const lastSummary = latestEvent.history || latestEvent.status || 'Unknown Status';

        return {
            last_status: lastSummary,
            last_track: JSON.stringify(events),
            last_track_datetime: sortableDate,
        };
    }
}

export class CorreoArgentinoEcommerceClient extends BaseCorreoArgentinoClient {
    async updateTrack(params: BaseUpdateParams): Promise<UpdateResponse> {
        const { tracking_code } = params;
        const body = new URLSearchParams();
        body.append('action', 'ecommerce');
        body.append('id', tracking_code);
        return this.post(body);
    }
}

export class CorreoArgentinoOndncClient extends BaseCorreoArgentinoClient {
    async updateTrack(params: BaseUpdateParams): Promise<UpdateResponse> {
        const { tracking_code } = params;

        // Parse: HC330189056AR -> producto=HC, id=330189056, pais=AR
        const regex = /^([A-Z]{2})(\d+)([A-Z]{2})$/;
        const match = tracking_code.match(regex);

        if (!match) {
            throw new Error('Invalid ONDNC tracking code format. Expected like HC123456789AR');
        }

        const [_, producto, id, pais] = match;

        const body = new URLSearchParams();
        body.append('action', 'ondnc');
        body.append('id', id);
        body.append('producto', producto);
        body.append('pais', pais);

        return this.post(body);
    }
}
