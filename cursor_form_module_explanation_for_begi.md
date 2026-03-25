# Form module explanation for beginners
_Exported on 2/23/2026 at 18:05:29 GMT+5:30 from Cursor (2.2.43)_

---

**User**

explain me each and everything in form module in this project as I am a beginner 

Explain me the Form module step by step for beginners

Explain me the Form module step by step for beginners

---

**Cursor**

I’ll first locate the “Form” module in your project, then walk through its files and logic in simple, beginner-friendly steps. I’ll start by scanning the project structure to find anything related to forms.

Scanning the `forms` module files now and then I’ll walk you through how it works in simple, step‑by‑step language.

### Big picture: what is the `forms` module?

- **Technology**: This backend is built with **NestJS** (a Node.js framework).  
- **Module idea**: A **NestJS module** is just a group of related features.  
- **`FormsModule` goal**: Everything related to **forms** (creating a form, updating it, sending it to patients, listing submissions, tagging, spam, analytics, etc.) is grouped in `src/modules/forms`.

So, instead of one huge file, your project splits “form work” into many **small feature modules**, and then collects them under one main `FormsModule`.

---

### 1. The main `FormsModule` (entry point for “forms” features)

File: `src/modules/forms/forms.module.ts`

This file tells NestJS: “These are all the sub-features that belong to the forms area.”

In simple terms:

- It **imports** many small modules like:
  - `UpsertFormModule` – create or update a form
  - `ListAllFormsModule` – list forms
  - `FormSubmissionModule` – handle form submissions
  - `SendFormRequestModule`, `SendBulkFormRequestModule` – send form links/requests
  - `FormRevisionHistoryModule` – track form changes
  - `FormArchiveStatusUpdateModule`, `GetArchiveFormListModule` – archive/unarchive
  - `AddTagsModule`, `RemoveTagModule` – tags on forms
  - `GetFormsPerformanceModule`, `GetRequestFunnelModule`, `GetDeviceUsedDataModule` – analytics
  - `FormWebhookModule` – handle form-related webhooks
  - …and many others (all one specific use-case each).

The important part is the `@Module` decorator:

```42:86:/home/gauribidwai/CustomerPortal/src/modules/forms/forms.module.ts
@Module({
  imports: [
    SendBulkFormRequestModule,
    GetFormDataModule,
    GetFormDataForScriptModule,
    RenameFormByIdModule,
    UpsertFormModule,
    // ... many more ...
    GetExpiredSendFormRequestModule,
  ],
})
export class FormsModule {}
```

**Beginner explanation**:

- `@Module({ imports: [...] })` tells NestJS:
  - “Please load all these mini form modules and consider them part of `FormsModule`.”
- `FormsModule` itself doesn’t have logic; it’s an **organizer**.

---

### 2. Common pattern inside each small feature module

Most subfolders under `forms` follow the same pattern:

Example folder: `upsert-form/`  
Files:

- `upsert-form.controller.ts` – handles **HTTP requests** (API entry).
- `upsert-form.service.ts` – contains **business logic** (what to actually do).
- `upsert-form.module.ts` – wires **controller + service** together as a small NestJS module.

You’ll see similar structure in others like `list-all-forms/`, `submission-list/`, `form-archive-status-update/`, etc.

---

### 3. Detailed example: “Upsert Form” (create/update a form)

Let’s go step by step like a request flowing through the code.

#### 3.1 Route & Controller (what endpoint is available?)

File: `src/modules/forms/upsert-form/upsert-form.controller.ts`

Key things:

- `@Controller('forms')`  
  → All routes here start with `/forms`.

- `@Post('upsert-form')`  
  → This creates an endpoint `POST /forms/upsert-form`.

- `@UseGuards(AuthGuard)`  
  → Only logged‑in users (with a valid token) can call this API.

- Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiBody`, `@ApiResponse`)  
  → Used to generate **API docs**, not core logic, but very useful.

- Method signature:

```25:32:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.controller.ts
@ApiTags('FORMS')
@Controller('forms')
export class UpsertFormController {
  constructor(private readonly upsertFormService: UpsertFormService) {}
```

```30:38:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.controller.ts
  @Post('upsert-form')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upsert Form',
    description:
      'API to create a new form or update an existing form based on the provided data.',
  })
```

```76:82:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.controller.ts
  async upsertForm(
    @Body() upsertFormDto: UpsertFormRequestDto,
    @Req() req: Request,
  ): Promise<GenericResponse<UpsertFormResponse | null>> {
    try {
      return await this.upsertFormService.upsertForm(upsertFormDto, req);
    } catch (error) {
      return errorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        RESPONSE_MESSAGES.COMMON.INTERNAL_ERROR,
        error instanceof Error ? error.message : String(error),
      );
    }
  }
```

**Beginner summary**:

- When someone calls `POST /forms/upsert-form` with JSON body:
  - NestJS converts the body into `UpsertFormRequestDto` (explained next).
  - The controller calls `this.upsertFormService.upsertForm(...)`.
  - If anything crashes, it sends a generic error using `errorResponse`.

---

#### 3.2 DTO: what data does the API expect?

File: `src/modules/forms/dto/upsert-form.dto.ts`

This defines:

- **Request payload** shape (`UpsertFormRequestDto`)
- **Response data** shape (`UpsertFormResponse`)

Example:

```11:20:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
export class UpsertFormRequestDto {
  @ApiProperty({
    description: 'Type of the form (e.g., daily)',
    example: 'daily',
    required: false,
  })
  @IsOptional()
  @IsString()
  formType?: string;
```

```21:28:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
  @ApiProperty({
    description: 'Actual form content in JSON/String format',
    example: '...',
  })
  @IsString()
  @IsNotEmpty()
  formData: string;
```

```30:37:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
  @ApiProperty({
    description: 'Tags associated with the form for search/filtering',
    example: [],
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  tags: string[];
```

```39:46:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
  @ApiProperty({
    description: 'Display name of the form',
    example: 'Patient Intake Form',
    required: false,
  })
  @IsOptional()
  @IsString()
  formName?: string;
```

```48:55:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
  @ApiProperty({
    description: 'Form ID for update. Do not send for create.',
    example: 'fd8d7c2a',
    required: false,
  })
  @IsOptional()
  @IsString()
  form_info_id?: string;
}
```

Response:

```58:66:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/upsert-form.dto.ts
export class UpsertFormResponse {
  @ApiProperty({
    description: 'Unique ID of the created or updated form',
    example: 'FORM12345',
  })
  @IsAlpha()
  @MinLength(1)
  @IsString()
  form_info_id: string;
}
```

**Beginner summary**:

- DTO = “Data Transfer Object” → a **class that describes the expected JSON**.
- `class-validator` decorators (`@IsString`, `@IsNotEmpty`, `@IsOptional`) ensure the request body is valid.
- `@ApiProperty` describes the field in Swagger UI.

---

#### 3.3 Service: actual logic to create/update the form

File: `src/modules/forms/upsert-form/upsert-form.service.ts`

Key ideas:

- `@Injectable()` marks it as a **service**.
- It uses:
  - **TypeORM Repository** to talk to DB (`formEntity` of `FormInfo`).
  - A **custom decorator** `@daily()` to get a database connection for the correct location.
  - Other services:
    - `FormRevisionHistoryService` – logs what happened.
    - `CreatePerFormSettingsService` – creates default settings for a new form.
  - Helpers:
    - `sendResponse` and `errorResponse` to send standardized API responses.
    - `RESPONSE_MESSAGES` for consistent text.

Flow inside `upsertForm`:

```22:38:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.service.ts
  async upsertForm(
    upsertFormDto: UpsertFormRequestDto,
    req?: any,
  ): Promise<GenericResponse<UpsertFormResponse | null>> {
    try {
      const prefix = process.env.LOCATION_DB_PRIFIX;
      const locationId = req?.user?.locationId;
      const db = `${prefix}${locationId}`;
      const dbName = db;
      let formEntity: Repository<any> = await this.ormEntity({
        database: dbName,
        entities: ['FormInfo'],
      });

      formEntity = formEntity['FormInfo'];
```

- Builds the **database name** based on the logged‑in user’s `locationId`.
- Uses `ormEntity` helper (with `@daily()` decorator) to get a repo for entity `FormInfo`.

Then it checks if this is **update or create**:

##### If updating (form_info_id exists):

```40:83:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.service.ts
      if (upsertFormDto?.form_info_id) {
        const getFormDetailsById = await formEntity.findOne({
          where: {
            formInfoId: Number(upsertFormDto?.form_info_id),
          },
        });

        if (!getFormDetailsById) {
          const response: UpsertFormResponse = {
            form_info_id: upsertFormDto?.form_info_id,
          };

          return sendResponse(
            RESPONSE_MESSAGES.FORMS.FAILED_TO_FETCH_FORM,
            response,
            HttpStatus.OK,
          );
        }

        const updatedData = {
          formInfoId: Number(upsertFormDto?.form_info_id),
          ...upsertFormDto,
          updatedBy: '2',
        };

        const savedData: FormInfo = await formEntity.save(updatedData);

        const response: UpsertFormResponse = {
          form_info_id: String(savedData?.formInfoId),
        };

        await this.formRevisionHistoryService.formRevisionHistory({
          formId: response.form_info_id,
          message: `staffName updated this form.`,
          status: formHistoryType.Success,
        });

        return sendResponse(
          RESPONSE_MESSAGES.FORMS.UPDATED,
          response,
          HttpStatus.OK,
        );
      }
```

- Looks up the existing form.
- If **not found**, returns a “failed to fetch form” message.
- If found, builds `updatedData`, saves it, logs revision history, returns “updated” with `form_info_id`.

##### If creating (no form_info_id):

```86:123:/home/gauribidwai/CustomerPortal/src/modules/forms/upsert-form/upsert-form.service.ts
      const finalPayload = {
        ...upsertFormDto,
        createdBy: '1',
        updatedBy: '1',
      };

      const createdPayload = await formEntity.create(finalPayload);
      const savedData: FormInfo = await formEntity.save(createdPayload);

      await this.createPerFormSettingsService.createPerFormSettings({
        email_subject: `New Form Submitted - ${savedData?.formName}`,
        email_to: ['premdarji@medianv.com'], //TODO need to change it dynamically
        form_info_id: String(savedData?.formInfoId),
        email_bcc: [],
        email_cc: [],
        thankyou_url: '',
      });

      const response: UpsertFormResponse = {
        form_info_id: String(savedData.formInfoId),
      };

      await this.formRevisionHistoryService.formRevisionHistory({
        formId: response.form_info_id,
        message: `staffName created this form.`,
        status: formHistoryType.Created,
      });

      return sendResponse(
        RESPONSE_MESSAGES.FORMS.CREATED,
        response,
        HttpStatus.CREATED,
      );
```

- Builds a new row (`finalPayload`) including `createdBy` / `updatedBy` (TODO to take from token).
- Saves the form.
- Creates **default per-form settings** (like default email subject/to).
- Logs revision history with message “created this form”.
- Returns `201 CREATED` with new `form_info_id`.

If anything throws an error, the catch block returns a standard 500 error.

---

### 4. What the rest of the folders do (high-level)

Each of these is a small module with its own controller/service, but they all follow the same NestJS pattern:

- **form creation / config**
  - `upsert-form/` – create or update a form definition.
  - `copy-form/` – duplicate an existing form.
  - `rename-form-by-id/` – change form name.
  - `create-per-form-settings/`, `get-per-form-settings/` – settings per form (email, redirects, etc.).
  - `form-module-per-location-settings/`, `get-form-module-per-location-settings/` – settings per location.

- **sending forms & requests**
  - `send-form-request/` – send a request to fill a specific form.
  - `send-bulk-form-request/` – send many requests at once.
  - `send-request/` – generic send request flow.
  - `create-request-event/` – likely logs events around requests.

- **submissions & status**
  - `form-submission/` – save incoming filled form data.
  - `submission-list/` – list submissions.
  - `form-submission-archive-status-update/`, `form-archive-status-update/` – archive/unarchive.
  - `get-archive-form-list/`, `get-spam-or-archive-list/` – fetch archived/spam items.
  - `marked-form-submission-as-spam-unspam/` – mark/unmark spam.
  - `update-form-status/`, `update-form-request-status/`, `update-expired-request-status/` – status changes.

- **listing & logs**
  - `list-all-forms/` – list forms.
  - `list-all-form-requests/` – list requests sent.
  - `list-request-log/` – log history.

- **analytics / reporting**
  - `get-forms-performance/` – performance metrics.
  - `get-request-funnel/` – funnel of form requests.
  - `get-browser-source/`, `get-device-used-data/` – where/which device submissions come from.
  - `get-form-location-list/` – forms per location.

- **tags**
  - `add-tag/`, `remove-tag/` – tag management.
  - DTOs: `add-tags.dto.ts`, `remove-tag.dto.ts`, `remove-tag-response.dto.ts`.

- **integration / widgets**
  - `forms-display-widget/` – configuration for embedding/display.
  - `get-form-data/`, `get-form-data-for-script/` – getting form JSON for front-end/scripts.
  - `form-webhook/` – webhook handling for external systems.
  - `get-expired-send-form-request/` – expired request handling.

The `dto/` folder contains **all the input/output schemas** for these operations (for validation and Swagger docs).

---

### 5. How to mentally model the whole forms module (as a beginner)

Think of it like this:

- **`FormsModule`** = “Forms Feature Area”
- Inside it you have many **small features**:
  - “Create/Update a form” (upsert)
  - “Send a form to patients”
  - “Store submissions”
  - “Tag a form”
  - “Archive/unarchive”
  - “Show analytics”
- Each small feature uses the same NestJS pattern:
  - **Controller** → defines routes and handles HTTP.
  - **DTOs** → define structure and validation of request/response data.
  - **Service** → does DB work and business rules.
  - **Module** → wires controller + service and is imported into `FormsModule`.

---

### 6. What would you like next?

If you tell me what you care about most, I can go **even more step‑by‑step** on that part, for example:

- “How is a form submission saved?”  
- “How are tags added and removed from a form?”  
- “How does form analytics (like `get-forms-performance`) work?”  

Or, if you want, I can create a **simple diagram + pseudo‑flow** for one complete journey:
> Admin creates a form → sends it to a patient → patient submits → submission is stored → analytics updated.

```typescript
@Module({
  imports: [
    SendBulkFormRequestModule,
    GetFormDataModule,
    GetFormDataForScriptModule,
    RenameFormByIdModule,
    UpsertFormModule,
    // ... many more ...
    GetExpiredSendFormRequestModule,
  ],
})
export class FormsModule {}
```

```typescript
@ApiTags('FORMS')
@Controller('forms')
export class UpsertFormController {
  constructor(private readonly upsertFormService: UpsertFormService) {}
```

```typescript
  @Post('upsert-form')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upsert Form',
    description:
      'API to create a new form or update an existing form based on the provided data.',
  })
```

```typescript
  async upsertForm(
    @Body() upsertFormDto: UpsertFormRequestDto,
    @Req() req: Request,
  ): Promise<GenericResponse<UpsertFormResponse | null>> {
    try {
      return await this.upsertFormService.upsertForm(upsertFormDto, req);
    } catch (error) {
      return errorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        RESPONSE_MESSAGES.COMMON.INTERNAL_ERROR,
        error instanceof Error ? error.message : String(error),
      );
    }
  }
```

```typescript
export class UpsertFormRequestDto {
  @ApiProperty({
    description: 'Type of the form (e.g., daily)',
    example: 'daily',
    required: false,
  })
  @IsOptional()
  @IsString()
  formType?: string;
```

```typescript
  @ApiProperty({
    description: 'Actual form content in JSON/String format',
    example: '...',
  })
  @IsString()
  @IsNotEmpty()
  formData: string;
```

```typescript
  @ApiProperty({
    description: 'Tags associated with the form for search/filtering',
    example: [],
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  tags: string[];
```

```typescript
  @ApiProperty({
    description: 'Display name of the form',
    example: 'Patient Intake Form',
    required: false,
  })
  @IsOptional()
  @IsString()
  formName?: string;
```

```typescript
  @ApiProperty({
    description: 'Form ID for update. Do not send for create.',
    example: 'fd8d7c2a',
    required: false,
  })
  @IsOptional()
  @IsString()
  form_info_id?: string;
}
```

```typescript
export class UpsertFormResponse {
  @ApiProperty({
    description: 'Unique ID of the created or updated form',
    example: 'FORM12345',
  })
  @IsAlpha()
  @MinLength(1)
  @IsString()
  form_info_id: string;
}
```

```typescript
  async upsertForm(
    upsertFormDto: UpsertFormRequestDto,
    req?: any,
  ): Promise<GenericResponse<UpsertFormResponse | null>> {
    try {
      const prefix = process.env.LOCATION_DB_PRIFIX;
      const locationId = req?.user?.locationId;
      const db = `${prefix}${locationId}`;
      const dbName = db;
      let formEntity: Repository<any> = await this.ormEntity({
        database: dbName,
        entities: ['FormInfo'],
      });

      formEntity = formEntity['FormInfo'];
```

```typescript
      if (upsertFormDto?.form_info_id) {
        const getFormDetailsById = await formEntity.findOne({
          where: {
            formInfoId: Number(upsertFormDto?.form_info_id),
          },
        });

        if (!getFormDetailsById) {
          const response: UpsertFormResponse = {
            form_info_id: upsertFormDto?.form_info_id,
          };

          return sendResponse(
            RESPONSE_MESSAGES.FORMS.FAILED_TO_FETCH_FORM,
            response,
            HttpStatus.OK,
          );
        }

        const updatedData = {
          formInfoId: Number(upsertFormDto?.form_info_id),
          ...upsertFormDto,
          updatedBy: '2',
        };

        const savedData: FormInfo = await formEntity.save(updatedData);

        const response: UpsertFormResponse = {
          form_info_id: String(savedData?.formInfoId),
        };

        await this.formRevisionHistoryService.formRevisionHistory({
          formId: response.form_info_id,
          message: `staffName updated this form.`,
          status: formHistoryType.Success,
        });

        return sendResponse(
          RESPONSE_MESSAGES.FORMS.UPDATED,
          response,
          HttpStatus.OK,
        );
      }
```

```typescript
      const finalPayload = {
        ...upsertFormDto,
        createdBy: '1',
        updatedBy: '1',
      };

      const createdPayload = await formEntity.create(finalPayload);
      const savedData: FormInfo = await formEntity.save(createdPayload);

      await this.createPerFormSettingsService.createPerFormSettings({
        email_subject: `New Form Submitted - ${savedData?.formName}`,
        email_to: ['premdarji@medianv.com'], //TODO need to change it dynamically
        form_info_id: String(savedData?.formInfoId),
        email_bcc: [],
        email_cc: [],
        thankyou_url: '',
      });

      const response: UpsertFormResponse = {
        form_info_id: String(savedData.formInfoId),
      };

      await this.formRevisionHistoryService.formRevisionHistory({
        formId: response.form_info_id,
        message: `staffName created this form.`,
        status: formHistoryType.Created,
      });

      return sendResponse(
        RESPONSE_MESSAGES.FORMS.CREATED,
        response,
        HttpStatus.CREATED,
      );
```

---

**User**

How does form analytics (like get-forms-performance) work?

---

**Cursor**

I’ll dig into the `get-forms-performance` controller/service/DTO now and then explain the analytics flow step by step in beginner-friendly terms.

### 1. What is “forms performance” in this project?

This API answers the question:

> “Between a start date and end date, **how well did each form perform**?  
> i.e. how many requests were sent, how many submissions came back, and what is the conversion rate?”

The endpoint is:

- **Method**: `GET`
- **URL**: `/forms/get-forms-performance`
- **Auth**: Protected by `AuthGuard` (must be logged in / have a valid token).

---

### 2. What does the request look like?

File: `get-forms-performance.controller.ts`

```34:38:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.controller.ts
  @Get('get-forms-performance')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
```

The controller expects **query params** that match `GetFormsPerformanceRequestDto`:

```4:17:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/get-forms-performance.dto.ts
export class GetFormsPerformanceRequestDto {
  @ApiProperty({
    example: '2025-01-01',
    description: 'start date (YYYY-MM-DD)',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '2025-01-30',
    description: 'end date (YYYY-MM-DD)',
  })
  @IsString()
  endDate: string;
}
```

**So you call it like**:

- `GET /forms/get-forms-performance?startDate=2025-01-01&endDate=2025-01-30`

The controller simply forwards the work to the service:

```84:90:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.controller.ts
  async getFormsPerformance(
    @Query() query: GetFormsPerformanceRequestDto,
    @Req() req: Request,
  ): Promise<GenericResponse<FormsPerformanceResponseDto>> {
    try {
      return this.getFormsPerformanceService.getFormsPerformance(query, req);
```

---

### 3. What does the response look like?

DTOs:

```52:69:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/get-forms-performance.dto.ts
export class FormsPerformanceResponseDto {
  @ApiProperty({
    description: 'Total number of form requests across all forms',
    example: 1000,
  })
  totalRequestCount: number;

  @ApiProperty({
    description: 'Total number of form submissions across all forms',
    example: 620,
  })
  totalSubmissionCount: number;

  @ApiProperty({
    description: 'Performance details of each form',
    type: [FormsPerformanceResponseDataDto],
  })
  formData: FormsPerformanceResponseDataDto[];
}
```

Each item in `formData`:

```20:49:/home/gauribidwai/CustomerPortal/src/modules/forms/dto/get-forms-performance.dto.ts
export class FormsPerformanceResponseDataDto {
  formId: string;       // Unique form ID
  formName: string;     // Name of form
  reqCount: number;     // Requests count
  subCount: number;     // Submissions count
  conversionRate: number; // Conversion rate (percentage)
}
```

Swagger example in controller:

```48:66:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.controller.ts
        message: RESPONSE_MESSAGES.FORMS.FORM_PERFORMANCE_FETCHED,
        data: {
          totalRequestCount: 1000,
          totalSubmissionCount: 620,
          formData: [
            {
              formId: 'FORM_12345',
              formName: 'Patient Registration Form',
              reqCount: 200,
              subCount: 120,
              conversionRate: 60,
            },
            {
              formId: 'FORM_67890',
              formName: 'Appointment Booking Form',
              reqCount: 300,
              subCount: 180,
              conversionRate: 60,
            },
          ],
        },
```

---

### 4. How does the service calculate analytics? (step by step)

File: `get-forms-performance.service.ts`

#### 4.1 Get the right database and repositories

```125:143:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
  async getFormsPerformance(
    query: GetFormsPerformanceRequestDto,
    req?: any,
  ): Promise<GenericResponse<FormsPerformanceResponseDto>> {
    try {
      const { startDate, endDate } = query;
      const prefix = process.env.LOCATION_DB_PRIFIX;
      const locationId = req?.user?.locationId;
      const db = `${prefix}${locationId}`;
      const dbName = db;

      const repositories = await this.ormEntity({
        database: dbName,
        entities: ['FormInfo', 'FormRequest', 'FormSubmission'],
      });

      const formRequestRepo: Repository<any> = repositories.FormRequest;
```

- The system is **multi-tenant**: each location has its own DB.
- It builds DB name from environment prefix + `locationId` from the user token.
- Using the `@daily()` helper, it gets repositories for:
  - `FormInfo` – basic form metadata.
  - `FormRequest` – each time a form is sent/requested.
  - `FormSubmission` – when a user submits a form.
- It then focuses on `FormRequest` repo (`formRequestRepo`) to run analytics queries.

#### 4.2 Get per‑form performance data

```13:21:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
  private async getFormPerformanceData(
    formRequestRepo: Repository<any>,
    startDate: string,
    endDate: string,
  ): Promise<any[]> {
    try {
      return await formRequestRepo
        .createQueryBuilder('fr')
```

- It uses TypeORM’s `createQueryBuilder` on `FormRequest` (alias `fr`).

Joins with submissions and forms:

```21:37:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
        .leftJoin(
          'FormSubmission',
          'fs',
          `
          fs.request_id = fr.form_request_id::varchar
          AND fs.form_info_id = fr.form_info_id
          AND fs.is_deleted = false
        `,
        )
        .innerJoin(
          'FormInfo',
          'fi',
          `
          fi.form_info_id = fr.form_info_id
          AND fi.is_deleted = false
        `,
        )
```

- **Left join** to `FormSubmission`:
  - So if there is a request but **no submission**, the row is still counted (req count).
- **Inner join** with `FormInfo` to get `form_name`.

Filter by date and status:

```38:43:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
        .where('fr.created_at BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        })
        .andWhere('fr.is_deleted = false')
        .andWhere('fr.is_active = true')
```

- Only requests created **between start and end date**.
- Excludes deleted / inactive requests.

Select metrics:

```44:56:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
        .select([
          'fr.form_info_id AS "formId"',
          'fi.form_name AS "formName"',
          'COUNT(DISTINCT fr.form_request_id) AS "reqCount"',
          'COUNT(DISTINCT fs.request_id) AS "subCount"',
          `
          ROUND(
            (COUNT(DISTINCT fs.request_id)::decimal * 100)
            / NULLIF(COUNT(DISTINCT fr.form_request_id), 0),
            2
          ) AS "growth"
        `,
        ])
        .groupBy('fr.form_info_id')
        .addGroupBy('fi.form_name')
        .orderBy('"growth"', 'DESC')
        .limit(10)
        .getRawMany();
```

For each form:

- **`reqCount`** = how many unique `FormRequest` rows.
- **`subCount`** = how many unique `FormSubmission` rows.
- **`growth`** = conversion rate:
  - $growth = \text{round}(\frac{\text{submissions} \times 100}{\text{requests}}, 2)$
  - `NULLIF` prevents division by zero.
- Groups by `form_info_id` and `form_name`.
- Orders by `growth` (conversion) **descending**.
- Takes top **10** forms.

So this function returns up to 10 top-performing forms with raw numbers as strings.

#### 4.3 Get overall totals across all forms

```69:88:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
  private async getFormPerformanceTotals(
    formRequestRepo: Repository<any>,
    startDate: string,
    endDate: string,
  ): Promise<{
    totalRequestCount: number;
    totalSubmissionCount: number;
  }> {
    try {
      const totals = await formRequestRepo
        .createQueryBuilder('fr')
        .leftJoin(
          'FormSubmission',
          'fs',
          `
          fs.request_id = fr.form_request_id::varchar
          AND fs.form_info_id = fr.form_info_id
          AND fs.is_deleted = false
        `,
        )
        .innerJoin(
          'FormInfo',
          'fi',
          `
          fi.form_info_id = fr.form_info_id
          AND fi.is_deleted = false
        `,
        )
```

Same joins and filters as above:

```97:103:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
        .where('fr.created_at BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        })
        .andWhere('fr.is_deleted = false')
        .andWhere('fr.is_active = true')
```

But here it only selects totals:

```103:107:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
        .select([
          'COUNT(DISTINCT fr.form_request_id) AS "totalRequestCount"',
          'COUNT(DISTINCT fs.request_id) AS "totalSubmissionCount"',
        ])
        .getRawOne();
```

Then converts to numbers and returns an object.

#### 4.4 Transform and filter data, build final response

Back in `getFormsPerformance`:

```144:155:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
      const data = await this.getFormPerformanceData(
        formRequestRepo,
        startDate,
        endDate,
      );

      let transformedData = data.map((item) => ({
        ...item,
        reqCount: Number(item.reqCount) || 0,
        subCount: Number(item.subCount) || 0,
        growth: Number(item.growth) || 0,
      }));
```

- Raw DB values come back as strings; they are converted to numbers.

Then:

```157:159:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
      if (transformedData?.length) {
        transformedData = transformedData?.filter((fData) => fData?.growth > 0);
      }
```

- **Filters out forms with `growth` (conversion) <= 0**.  
  So only forms that had at least 1 submission and a positive conversion rate are returned.

Get the totals:

```161:169:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
      const totals = await this.getFormPerformanceTotals(
        formRequestRepo,
        startDate,
        endDate,
      );

      const totalRequestCount = totals.totalRequestCount;
      const totalSubmissionCount = totals.totalSubmissionCount;
```

Build final DTO:

```170:174:/home/gauribidwai/CustomerPortal/src/modules/forms/get-forms-performance/get-forms-performance.service.ts
      const finalResponse: FormsPerformanceResponseDto = {
        totalRequestCount,
        totalSubmissionCount,
        formData: transformedData,
      };
```

And return via `sendResponse`:

```175:179:/home/ga

```typescript
  @Get('get-forms-performance')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
```

```typescript
export class GetFormsPerformanceRequestDto {
  @ApiProperty({
    example: '2025-01-01',
    description: 'start date (YYYY-MM-DD)',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '2025-01-30',
    description: 'end date (YYYY-MM-DD)',
  })
  @IsString()
  endDate: string;
}
```

```typescript
  async getFormsPerformance(
    @Query() query: GetFormsPerformanceRequestDto,
    @Req() req: Request,
  ): Promise<GenericResponse<FormsPerformanceResponseDto>> {
    try {
      return this.getFormsPerformanceService.getFormsPerformance(query, req);
```

```typescript
export class FormsPerformanceResponseDto {
  @ApiProperty({
    description: 'Total number of form requests across all forms',
    example: 1000,
  })
  totalRequestCount: number;

  @ApiProperty({
    description: 'Total number of form submissions across all forms',
    example: 620,
  })
  totalSubmissionCount: number;

  @ApiProperty({
    description: 'Performance details of each form',
    type: [FormsPerformanceResponseDataDto],
  })
  formData: FormsPerformanceResponseDataDto[];
}
```

```typescript
export class FormsPerformanceResponseDataDto {
  formId: string;       // Unique form ID
  formName: string;     // Name of form
  reqCount: number;     // Requests count
  subCount: number;     // Submissions count
  conversionRate: number; // Conversion rate (percentage)
}
```

```typescript
        message: RESPONSE_MESSAGES.FORMS.FORM_PERFORMANCE_FETCHED,
        data: {
          totalRequestCount: 1000,
          totalSubmissionCount: 620,
          formData: [
            {
              formId: 'FORM_12345',
              formName: 'Patient Registration Form',
              reqCount: 200,
              subCount: 120,
              conversionRate: 60,
            },
            {
              formId: 'FORM_67890',
              formName: 'Appointment Booking Form',
              reqCount: 300,
              subCount: 180,
              conversionRate: 60,
            },
          ],
        },
```

```typescript
  async getFormsPerformance(
    query: GetFormsPerformanceRequestDto,
    req?: any,
  ): Promise<GenericResponse<FormsPerformanceResponseDto>> {
    try {
      const { startDate, endDate } = query;
      const prefix = process.env.LOCATION_DB_PRIFIX;
      const locationId = req?.user?.locationId;
      const db = `${prefix}${locationId}`;
      const dbName = db;

      const repositories = await this.ormEntity({
        database: dbName,
        entities: ['FormInfo', 'FormRequest', 'FormSubmission'],
      });

      const formRequestRepo: Repository<any> = repositories.FormRequest;
```

```typescript
  private async getFormPerformanceData(
    formRequestRepo: Repository<any>,
    startDate: string,
    endDate: string,
  ): Promise<any[]> {
    try {
      return await formRequestRepo
        .createQueryBuilder('fr')
```

```typescript
        .leftJoin(
          'FormSubmission',
          'fs',
          `
          fs.request_id = fr.form_request_id::varchar
          AND fs.form_info_id = fr.form_info_id
          AND fs.is_deleted = false
        `,
        )
        .innerJoin(
          'FormInfo',
          'fi',
          `
          fi.form_info_id = fr.form_info_id
          AND fi.is_deleted = false
        `,
        )
```

```typescript
        .where('fr.created_at BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        })
        .andWhere('fr.is_deleted = false')
        .andWhere('fr.is_active = true')
```

```typescript
        .select([
          'fr.form_info_id AS "formId"',
          'fi.form_name AS "formName"',
          'COUNT(DISTINCT fr.form_request_id) AS "reqCount"',
          'COUNT(DISTINCT fs.request_id) AS "subCount"',
          `
          ROUND(
            (COUNT(DISTINCT fs.request_id)::decimal * 100)
            / NULLIF(COUNT(DISTINCT fr.form_request_id), 0),
            2
          ) AS "growth"
        `,
        ])
        .groupBy('fr.form_info_id')
        .addGroupBy('fi.form_name')
        .orderBy('"growth"', 'DESC')
        .limit(10)
        .getRawMany();
```

```typescript
  private async getFormPerformanceTotals(
    formRequestRepo: Repository<any>,
    startDate: string,
    endDate: string,
  ): Promise<{
    totalRequestCount: number;
    totalSubmissionCount: number;
  }> {
    try {
      const totals = await formRequestRepo
        .createQueryBuilder('fr')
        .leftJoin(
          'FormSubmission',
          'fs',
          `
          fs.request_id = fr.form_request_id::varchar
          AND fs.form_info_id = fr.form_info_id
          AND fs.is_deleted = false
        `,
        )
        .innerJoin(
          'FormInfo',
          'fi',
          `
          fi.form_info_id = fr.form_info_id
          AND fi.is_deleted = false
        `,
        )
```

```typescript
        .where('fr.created_at BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        })
        .andWhere('fr.is_deleted = false')
        .andWhere('fr.is_active = true')
```

```typescript
        .select([
          'COUNT(DISTINCT fr.form_request_id) AS "totalRequestCount"',
          'COUNT(DISTINCT fs.request_id) AS "totalSubmissionCount"',
        ])
        .getRawOne();
```

```typescript
      const data = await this.getFormPerformanceData(
        formRequestRepo,
        startDate,
        endDate,
      );

      let transformedData = data.map((item) => ({
        ...item,
        reqCount: Number(item.reqCount) || 0,
        subCount: Number(item.subCount) || 0,
        growth: Number(item.growth) || 0,
      }));
```

```typescript
      if (transformedData?.length) {
        transformedData = transformedData?.filter((fData) => fData?.growth > 0);
      }
```

```typescript
      const totals = await this.getFormPerformanceTotals(
        formRequestRepo,
        startDate,
        endDate,
      );

      const totalRequestCount = totals.totalRequestCount;
      const totalSubmissionCount = totals.totalSubmissionCount;
```

```typescript
      const finalResponse: FormsPerformanceResponseDto = {
        totalRequestCount,
        totalSubmissionCount,
        formData: transformedData,
      };
```

