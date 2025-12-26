import { CorreoArgentinoEcommerceClient, CorreoArgentinoOndncClient } from './CorreoArgentinoClient';
import { CarrierType } from '../types';

export const getCarrierClient = (carrier: CarrierType) => {
    switch (carrier) {
        case 'CORREO_ARGENTINO_ECOMMERCE':
            return new CorreoArgentinoEcommerceClient();
        case 'CORREO_ARGENTINO_ONDNC':
            return new CorreoArgentinoOndncClient();
        default:
            throw new Error('Carrier not implemented');
    }
};
