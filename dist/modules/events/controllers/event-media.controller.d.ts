import { Response } from 'express';
import { EventsService } from '../services/events.service';
export declare class EventMediaController {
    private readonly eventsService;
    constructor(eventsService: EventsService);
    serve(filename: string, response: Response): Promise<void>;
}
