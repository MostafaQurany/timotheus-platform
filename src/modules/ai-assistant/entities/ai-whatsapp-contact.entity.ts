import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ai_whatsapp_contacts')
@Index(['contactIdentifier'], { unique: true })
export class AiWhatsappContactEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'contact_identifier', type: 'varchar', length: 255 })
  contactIdentifier: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 32 })
  phoneNumber: string;

  @Column({ name: 'linked_user_id', type: 'uuid', nullable: true })
  linkedUserId: string | null;

  @Column({ name: 'verified_at', type: 'timestamp with time zone', nullable: true })
  verifiedAt: Date | null;

  @Column({ name: 'first_contact_at', type: 'timestamp with time zone' })
  firstContactAt: Date;

  @Column({ name: 'last_contact_at', type: 'timestamp with time zone' })
  lastContactAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;
}
