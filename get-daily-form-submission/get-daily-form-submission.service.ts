import { RESPONSE_MESSAGES } from '@common/constants';
import { errorResponse, GenericResponse, sendResponse } from '@common/http';
import { HttpStatus, Injectable } from '@nestjs/common';
import { GetDailyFormSubmissionResponseDto } from '../dto/get-Daily-Form-Submission-Response.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DailySubmission } from '../../../database/entities/index';
import { GetDailyFormSubmissionRequestDto } from '../dto/get-Daily-Form-Submission-Request.dto';

@Injectable()
export class GetDailyFormSubmissionService {
  constructor(
    @InjectRepository(DailySubmission)
    private readonly submissionRepository: Repository<DailySubmission>,
  ) {}

   //async findAllSubmissions(req: any , query: GetDailyFormSubmissionRequestDto): Promise<GenericResponse<GetDailyFormSubmissionResponseDto | null>> {
   async findAllSubmissions(req: any ): Promise<GenericResponse<GetDailyFormSubmissionResponseDto | null>> { 
  try {
        
      const limit = 10; 
      const currentPage = 1; 
      const skip = (currentPage - 1) * limit;

      //    const { page = 1 } = query;
      //  const skip = (page - 1) * limit;

      const [getsubmissions, totalCount] = await this.submissionRepository.findAndCount({
        // where: { isDeleted: false },
        order: { createdAt: 'DESC' },
        take: limit,
        skip: skip,
      });

      if (!getsubmissions || getsubmissions.length === 0) {
        return sendResponse(
          RESPONSE_MESSAGES.FORMS.FAILED_TO_FETCH_FORM,
          null,
          HttpStatus.OK,
        );
      }

      const finalResponse: GetDailyFormSubmissionResponseDto = {
        getDailyFormSubmissionDatas: getsubmissions.map((submission) => ({
          id: submission.id,
          phoneNumber: submission.phoneNumber,
          fullName: submission.fullName,
          practiceName: submission.practiceName,
          email: submission.email,
          websiteLink: submission.websiteLink,
          message: submission.message,
          isSpam: submission.isSpam,
          isDeleted: submission.isDeleted,
          createdBy: submission.createdBy,
          createdAt: submission.createdAt,
          updatedAt: submission.updatedAt,
          updatedBy: submission.updatedBy,
        })),
        totalCount,
        //  page: query.page || 1,
      limit: limit,
      page: currentPage,
    
      };

      return sendResponse(
        RESPONSE_MESSAGES.FORMS.FETCH_FORM_DATA,
        finalResponse,
        HttpStatus.OK,
      );
    } catch (error) {
      return errorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        RESPONSE_MESSAGES.COMMON.INTERNAL_ERROR,
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}