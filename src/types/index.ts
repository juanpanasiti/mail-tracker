export interface ITrack {
    id: number;
    tracking_code: string;
    name: string;
    carrier: CarrierType;
    is_pickup: boolean;
    last_status: string | null;
    last_track: string | null; // Serialized JSON
    last_track_datetime: string | null; // ISO string
}

export type CarrierType = 'CORREO_ARGENTINO_ECOMMERCE' | 'CORREO_ARGENTINO_ONDNC';

export const CARRIERS: { label: string; value: CarrierType }[] = [
    { label: 'Correo Argentino E-Commerce', value: 'CORREO_ARGENTINO_ECOMMERCE' },
    { label: 'Correo Argentino (Nacional)', value: 'CORREO_ARGENTINO_ONDNC' },
];

export interface TrackEvent {
    date: string;
    plant: string;
    history: string;
    status: string;
}

export interface UpdateResponse {
    last_status: string;
    last_track: string; // Serialized JSON of TrackEvent[] or similar
    last_track_datetime: string;
}

export interface BaseUpdateParams {
    tracking_code: string;
}

export interface CAECommerceUpdateParams extends BaseUpdateParams {
    action: 'ecommerce';
}
