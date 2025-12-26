import { UpdateResponse } from '../types';

export abstract class Carrier<TParams = any> {
    protected baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    abstract updateTrack(params: TParams): Promise<UpdateResponse>;
}
