import { Controller, Get, HttpStatus, Query, Req, UseGuards } from '@nestjs/common'; 
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetDailyFormSubmissionService } from './get-daily-form-submission.service';
import { GetDailyFormSubmissionResponseDto } from '../dto/get-Daily-Form-Submission-Response.dto';
import { GetDailyFormSubmissionRequestDto } from '../dto/get-Daily-Form-Submission-Request.dto';
import { RESPONSE_MESSAGES } from '@common/constants';
import { errorResponse } from '@common/http';
@ApiTags('Daily Submissions')
@Controller('daily-form-submission')
export class GetDailyFormSubmissionController {
  constructor(private readonly getDailyFormSubmissionService: GetDailyFormSubmissionService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all form submissions',
    description: 'Fetches all form submissions with pagination.'
   })
  @ApiResponse({ 
    status: 200, 
    description: 'List of submissions retrieved successfully.',
    type: GetDailyFormSubmissionResponseDto 
  })async submissions(
  @Req() req: any
   ///@Query() query: GetDailyFormSubmissionRequestDto 
) {
  try {
    
       //return await this.getDailyFormSubmissionService.findAllSubmissions(req, query);
       return await this.getDailyFormSubmissionService.findAllSubmissions(req);
      
    } catch (error) {
      return errorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        RESPONSE_MESSAGES.COMMON.INTERNAL_ERROR,
        error instanceof Error ? error.message : String(error),
      );
    }
}
}



