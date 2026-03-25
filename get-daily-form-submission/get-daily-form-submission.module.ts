import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailySubmission } from '../../../database/entities/index';
import { GetDailyFormSubmissionController } from './get-daily-form-submission.controller';
import { GetDailyFormSubmissionService } from './get-daily-form-submission.service';

@Module({
  imports: [TypeOrmModule.forFeature([DailySubmission])],
  controllers: [GetDailyFormSubmissionController],
  providers: [GetDailyFormSubmissionService],
})
export class GetDailyFormSubmissionModule {}