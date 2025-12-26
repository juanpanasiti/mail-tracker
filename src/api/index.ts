import { CorreoArgentinoClient } from './CorreoArgentinoClient';
import { CarrierType } from '../types';

export const getCarrierClient = (carrier: CarrierType) => {
    switch (carrier) {
        case 'CORREO_ARGENTINO_ECOMMERCE':
            return new CorreoArgentinoClient();
        default:
            throw new Error('Carrier not implemented');
    }
};
