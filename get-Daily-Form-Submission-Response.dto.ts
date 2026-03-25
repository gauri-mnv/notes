import { ApiProperty } from '@nestjs/swagger';

export class SubmissionDataDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: '1234567890' })
  phoneNumber: string;

  @ApiProperty({ example: 'Anaya Raj' })
  fullName: string;

  @ApiProperty({ example: 'Smile Dental', nullable: true })
  practiceName?: string;

  @ApiProperty({ example: 'anaya@medianv.com' })
  email: string;

  @ApiProperty({ example: 'https://example.com', nullable: true })
  websiteLink?: string;

  @ApiProperty({ example: 'Hello there', nullable: true })
  message?: string;

  @ApiProperty({ example: false })
  isSpam: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: 101, nullable: true })
  createdBy?: number;

  @ApiProperty({ example: '2026-03-02T12:17:02Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-03-02T12:17:02Z' })
  updatedAt: Date;

  @ApiProperty({ example: 101, nullable: true })
  updatedBy?: number;
}

export class GetDailyFormSubmissionResponseDto {
  @ApiProperty({ type: [SubmissionDataDto] })
  getDailyFormSubmissionDatas: SubmissionDataDto[];

  @ApiProperty({ example: 100 })
  totalCount: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;
}