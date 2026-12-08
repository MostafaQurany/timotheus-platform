"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const class_validator_1 = require("class-validator");
const create_event_dto_1 = require("./create-event.dto");
describe('CreateEventDto', () => {
    it('accepts uploaded cover URLs on localhost', async () => {
        const dto = Object.assign(new create_event_dto_1.CreateEventDto(), {
            coverImage: 'http://localhost:3000/api/v1/events-media/00000000-0000-0000-0000-000000000000.webp',
        });
        await expect((0, class_validator_1.validate)(dto)).resolves.toHaveLength(0);
    });
    it('still rejects unsupported protocols for cover URLs', async () => {
        const dto = Object.assign(new create_event_dto_1.CreateEventDto(), {
            coverImage: 'file://localhost/events/cover.webp',
        });
        const errors = await (0, class_validator_1.validate)(dto);
        expect(errors.map(({ property }) => property)).toContain('coverImage');
    });
});
//# sourceMappingURL=create-event.dto.spec.js.map