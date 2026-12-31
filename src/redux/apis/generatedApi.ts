import { baseApi as api } from "./baseApi";
export const addTagTypes = [
  "System",
  "Issues",
  "Results",
  "Specs",
  "Assumptions",
  "Result Errors",
  "Executions",
  "Reports",
  "Upload",
  "Users",
  "MCP",
  "Admin Users",
  "Authentication",
  "Error Formatter",
  "Prompts",
  "Skills",
  "Projects",
  "CTRF",
  "Upload API Keys",
  "Exports",
  "Test Scenarios",
  "Manual Test Runs",
  "Manual Test Run History",
  "Manual Test Run Detail",
  "Manual Run Environment Profiles",
] as const;
const injectedRtkApi = api
  .enhanceEndpoints({
    addTagTypes,
  })
  .injectEndpoints({
    endpoints: (build) => ({
      getApiV2Status: build.query<
        GetApiV2StatusApiResponse,
        GetApiV2StatusApiArg
      >({
        query: () => ({ url: `/api/v2/status` }),
        providesTags: ["System"],
      }),
      getApiV2Issues: build.query<
        GetApiV2IssuesApiResponse,
        GetApiV2IssuesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues`,
          params: {
            projectId: queryArg.projectId,
            category: queryArg.category,
            name: queryArg.name,
            page: queryArg.page,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["Issues"],
      }),
      postApiV2Issues: build.mutation<
        PostApiV2IssuesApiResponse,
        PostApiV2IssuesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues`,
          method: "POST",
          body: queryArg.createIssueRequest,
        }),
        invalidatesTags: ["Issues"],
      }),
      getApiV2IssuesWithStats: build.query<
        GetApiV2IssuesWithStatsApiResponse,
        GetApiV2IssuesWithStatsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues/with-stats`,
          params: {
            projectId: queryArg.projectId,
            category: queryArg.category,
            name: queryArg.name,
            page: queryArg.page,
            limit: queryArg.limit,
            statFrom: queryArg.statFrom,
            statTo: queryArg.statTo,
            type: queryArg["type"],
          },
        }),
        providesTags: ["Issues"],
      }),
      getApiV2IssuesByIssueId: build.query<
        GetApiV2IssuesByIssueIdApiResponse,
        GetApiV2IssuesByIssueIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues/${queryArg.issueId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Issues"],
      }),
      patchApiV2IssuesByIssueId: build.mutation<
        PatchApiV2IssuesByIssueIdApiResponse,
        PatchApiV2IssuesByIssueIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues/${queryArg.issueId}`,
          method: "PATCH",
          body: queryArg.updateIssueRequest,
        }),
        invalidatesTags: ["Issues"],
      }),
      deleteApiV2IssuesByIssueId: build.mutation<
        DeleteApiV2IssuesByIssueIdApiResponse,
        DeleteApiV2IssuesByIssueIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/issues/${queryArg.issueId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Issues", "Results"],
      }),
      getApiV2Results: build.query<
        GetApiV2ResultsApiResponse,
        GetApiV2ResultsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results`,
          params: {
            projectId: queryArg.projectId,
            tag: queryArg.tag,
            specId: queryArg.specId,
            specFile: queryArg.specFile,
            specName: queryArg.specName,
            environment: queryArg.environment,
            type: queryArg["type"],
            status: queryArg.status,
            reviewStatus: queryArg.reviewStatus,
            errorMessage: queryArg.errorMessage,
            issueName: queryArg.issueName,
            assumption: queryArg.assumption,
            from: queryArg["from"],
            to: queryArg.to,
            dates: queryArg.dates,
            page: queryArg.page,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["Results"],
      }),
      getApiV2ResultsByResultId: build.query<
        GetApiV2ResultsByResultIdApiResponse,
        GetApiV2ResultsByResultIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results/${queryArg.resultId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Results"],
      }),
      deleteApiV2ResultsByResultId: build.mutation<
        DeleteApiV2ResultsByResultIdApiResponse,
        DeleteApiV2ResultsByResultIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results/${queryArg.resultId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Results"],
      }),
      getApiV2ResultsStats: build.query<
        GetApiV2ResultsStatsApiResponse,
        GetApiV2ResultsStatsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results-stats`,
          params: {
            projectId: queryArg.projectId,
            dates: queryArg.dates,
          },
        }),
        providesTags: ["Results"],
      }),
      patchApiV2ResultsByResultIdAnalysis: build.mutation<
        PatchApiV2ResultsByResultIdAnalysisApiResponse,
        PatchApiV2ResultsByResultIdAnalysisApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results/${queryArg.resultId}/analysis`,
          method: "PATCH",
          body: queryArg.updateResultAnalysisRequest,
        }),
        invalidatesTags: ["Results"],
      }),
      patchApiV2ResultsByResultIdAnalysisFeedback: build.mutation<
        PatchApiV2ResultsByResultIdAnalysisFeedbackApiResponse,
        PatchApiV2ResultsByResultIdAnalysisFeedbackApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/results/${queryArg.resultId}/analysis-feedback`,
          method: "PATCH",
          body: queryArg.updateResultAnalysisFeedbackRequest,
        }),
        invalidatesTags: ["Results"],
      }),
      getApiV2SpecsBySpecId: build.query<
        GetApiV2SpecsBySpecIdApiResponse,
        GetApiV2SpecsBySpecIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/specs/${queryArg.specId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Specs"],
      }),
      deleteApiV2SpecsBySpecId: build.mutation<
        DeleteApiV2SpecsBySpecIdApiResponse,
        DeleteApiV2SpecsBySpecIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/specs/${queryArg.specId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Specs"],
      }),
      postApiV2Assumptions: build.mutation<
        PostApiV2AssumptionsApiResponse,
        PostApiV2AssumptionsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/assumptions`,
          method: "POST",
          body: queryArg.createAssumptionRequest,
        }),
        invalidatesTags: ["Assumptions"],
      }),
      patchApiV2AssumptionsByAssumptionId: build.mutation<
        PatchApiV2AssumptionsByAssumptionIdApiResponse,
        PatchApiV2AssumptionsByAssumptionIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/assumptions/${queryArg.assumptionId}`,
          method: "PATCH",
          body: queryArg.updateAssumptionRequest,
        }),
        invalidatesTags: ["Assumptions"],
      }),
      getApiV2AssumptionsByAssumptionId: build.query<
        GetApiV2AssumptionsByAssumptionIdApiResponse,
        GetApiV2AssumptionsByAssumptionIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/assumptions/${queryArg.assumptionId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Assumptions"],
      }),
      deleteApiV2AssumptionsByAssumptionId: build.mutation<
        DeleteApiV2AssumptionsByAssumptionIdApiResponse,
        DeleteApiV2AssumptionsByAssumptionIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/assumptions/${queryArg.assumptionId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Assumptions"],
      }),
      postApiV2ResultErrorsByResultErrorIdIssue: build.mutation<
        PostApiV2ResultErrorsByResultErrorIdIssueApiResponse,
        PostApiV2ResultErrorsByResultErrorIdIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}/issue`,
          method: "POST",
          body: queryArg.resultErrorIssueCreateRequest,
        }),
        invalidatesTags: ["Result Errors"],
      }),
      patchApiV2ResultErrorsByResultErrorIdIssue: build.mutation<
        PatchApiV2ResultErrorsByResultErrorIdIssueApiResponse,
        PatchApiV2ResultErrorsByResultErrorIdIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}/issue`,
          method: "PATCH",
          body: queryArg.resultErrorIssueUpdateRequest,
        }),
        invalidatesTags: ["Result Errors"],
      }),
      getApiV2ResultErrorsByResultErrorIdModalContext: build.query<
        GetApiV2ResultErrorsByResultErrorIdModalContextApiResponse,
        GetApiV2ResultErrorsByResultErrorIdModalContextApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}/modal-context`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Result Errors"],
      }),
      patchApiV2ResultErrorsByResultErrorIdAssignIssue: build.mutation<
        PatchApiV2ResultErrorsByResultErrorIdAssignIssueApiResponse,
        PatchApiV2ResultErrorsByResultErrorIdAssignIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}/assign-issue`,
          method: "PATCH",
          body: queryArg.assignIssueRequest,
        }),
        invalidatesTags: ["Result Errors"],
      }),
      patchApiV2ResultErrorsByResultErrorIdReview: build.mutation<
        PatchApiV2ResultErrorsByResultErrorIdReviewApiResponse,
        PatchApiV2ResultErrorsByResultErrorIdReviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}/review`,
          method: "PATCH",
        }),
        invalidatesTags: ["Result Errors"],
      }),
      patchApiV2ResultErrorsBulkReview: build.mutation<
        PatchApiV2ResultErrorsBulkReviewApiResponse,
        PatchApiV2ResultErrorsBulkReviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/bulk-review`,
          method: "PATCH",
          body: queryArg.bulkReviewRequest,
        }),
        invalidatesTags: ["Result Errors"],
      }),
      postApiV2ResultErrorsAnalyze: build.mutation<
        PostApiV2ResultErrorsAnalyzeApiResponse,
        PostApiV2ResultErrorsAnalyzeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/analyze`,
          method: "POST",
          body: queryArg.analyzeResultErrorsRequest,
        }),
        invalidatesTags: ["Result Errors"],
      }),
      getApiV2ResultErrorsByResultErrorId: build.query<
        GetApiV2ResultErrorsByResultErrorIdApiResponse,
        GetApiV2ResultErrorsByResultErrorIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/result-errors/${queryArg.resultErrorId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Result Errors"],
      }),
      getApiV2ExecutionsByExecutionId: build.query<
        GetApiV2ExecutionsByExecutionIdApiResponse,
        GetApiV2ExecutionsByExecutionIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/executions/${queryArg.executionId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Executions"],
      }),
      deleteApiV2ExecutionsByExecutionId: build.mutation<
        DeleteApiV2ExecutionsByExecutionIdApiResponse,
        DeleteApiV2ExecutionsByExecutionIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/executions/${queryArg.executionId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Executions"],
      }),
      postApiV2UploadJsonReport: build.mutation<
        PostApiV2UploadJsonReportApiResponse,
        PostApiV2UploadJsonReportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload-json-report`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Reports", "Results"],
      }),
      postApiV2UploadJsonReportApiKey: build.mutation<
        PostApiV2UploadJsonReportApiKeyApiResponse,
        PostApiV2UploadJsonReportApiKeyApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload-json-report-api-key`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Reports", "Results", "Upload"],
      }),
      getApiV2Users: build.query<GetApiV2UsersApiResponse, GetApiV2UsersApiArg>(
        {
          query: () => ({ url: `/api/v2/users` }),
          providesTags: ["Users"],
        },
      ),
      getApiV2UsersByUserId: build.query<
        GetApiV2UsersByUserIdApiResponse,
        GetApiV2UsersByUserIdApiArg
      >({
        query: (queryArg) => ({ url: `/api/v2/users/${queryArg.userId}` }),
        providesTags: ["Users"],
      }),
      patchApiV2UsersByUserId: build.mutation<
        PatchApiV2UsersByUserIdApiResponse,
        PatchApiV2UsersByUserIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/users/${queryArg.userId}`,
          method: "PATCH",
          body: queryArg.userUpdateRequest,
        }),
        invalidatesTags: ["Users"],
      }),
      patchApiV2UsersByUserIdIntegrations: build.mutation<
        PatchApiV2UsersByUserIdIntegrationsApiResponse,
        PatchApiV2UsersByUserIdIntegrationsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/users/${queryArg.userId}/integrations`,
          method: "PATCH",
          body: queryArg.userIntegrationsUpdateRequest,
        }),
        invalidatesTags: ["Users"],
      }),
      postApiV2UsersByUserIdMcpToken: build.mutation<
        PostApiV2UsersByUserIdMcpTokenApiResponse,
        PostApiV2UsersByUserIdMcpTokenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/users/${queryArg.userId}/mcp-token`,
          method: "POST",
        }),
        invalidatesTags: ["MCP"],
      }),
      deleteApiV2UsersByUserIdMcpToken: build.mutation<
        DeleteApiV2UsersByUserIdMcpTokenApiResponse,
        DeleteApiV2UsersByUserIdMcpTokenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/users/${queryArg.userId}/mcp-token`,
          method: "DELETE",
        }),
        invalidatesTags: ["MCP"],
      }),
      getApiV2AdminUsers: build.query<
        GetApiV2AdminUsersApiResponse,
        GetApiV2AdminUsersApiArg
      >({
        query: () => ({ url: `/api/v2/admin/users` }),
        providesTags: ["Admin Users"],
      }),
      postApiV2AdminUsersByUserIdApprove: build.mutation<
        PostApiV2AdminUsersByUserIdApproveApiResponse,
        PostApiV2AdminUsersByUserIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/admin/users/${queryArg.userId}/approve`,
          method: "POST",
        }),
        invalidatesTags: ["Admin Users"],
      }),
      postApiV2AdminUsersByUserIdSuspend: build.mutation<
        PostApiV2AdminUsersByUserIdSuspendApiResponse,
        PostApiV2AdminUsersByUserIdSuspendApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/admin/users/${queryArg.userId}/suspend`,
          method: "POST",
        }),
        invalidatesTags: ["Admin Users"],
      }),
      postApiV2AdminUsersByUserIdRestore: build.mutation<
        PostApiV2AdminUsersByUserIdRestoreApiResponse,
        PostApiV2AdminUsersByUserIdRestoreApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/admin/users/${queryArg.userId}/restore`,
          method: "POST",
        }),
        invalidatesTags: ["Admin Users"],
      }),
      patchApiV2AdminUsersByUserIdRole: build.mutation<
        PatchApiV2AdminUsersByUserIdRoleApiResponse,
        PatchApiV2AdminUsersByUserIdRoleApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/admin/users/${queryArg.userId}/role`,
          method: "PATCH",
          body: queryArg.adminUserRoleUpdateRequest,
        }),
        invalidatesTags: ["Admin Users"],
      }),
      getApiV2AuthConfig: build.query<
        GetApiV2AuthConfigApiResponse,
        GetApiV2AuthConfigApiArg
      >({
        query: () => ({ url: `/api/v2/auth/config` }),
        providesTags: ["Authentication"],
      }),
      postApiV2AuthSignup: build.mutation<
        PostApiV2AuthSignupApiResponse,
        PostApiV2AuthSignupApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/auth/signup`,
          method: "POST",
          body: queryArg.userSignupRequest,
        }),
        invalidatesTags: ["Authentication"],
      }),
      postApiV2AuthLogin: build.mutation<
        PostApiV2AuthLoginApiResponse,
        PostApiV2AuthLoginApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/auth/login`,
          method: "POST",
          body: queryArg.userLoginRequest,
        }),
        invalidatesTags: ["Authentication"],
      }),
      postApiV2AuthRefreshToken: build.mutation<
        PostApiV2AuthRefreshTokenApiResponse,
        PostApiV2AuthRefreshTokenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/auth/refresh-token`,
          method: "POST",
          body: queryArg.refreshTokenRequest,
        }),
        invalidatesTags: ["Authentication"],
      }),
      postApiV2AuthLogout: build.mutation<
        PostApiV2AuthLogoutApiResponse,
        PostApiV2AuthLogoutApiArg
      >({
        query: () => ({ url: `/api/v2/auth/logout`, method: "POST" }),
        invalidatesTags: ["Authentication"],
      }),
      postApiV2ErrorFormatter: build.mutation<
        PostApiV2ErrorFormatterApiResponse,
        PostApiV2ErrorFormatterApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/error-formatter`,
          method: "POST",
          body: queryArg.errorFormatterRequest,
        }),
        invalidatesTags: ["Error Formatter"],
      }),
      postApiV2ErrorFormatterResult: build.mutation<
        PostApiV2ErrorFormatterResultApiResponse,
        PostApiV2ErrorFormatterResultApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/error-formatter/result`,
          method: "POST",
          body: queryArg.errorSuggestionRequest,
        }),
        invalidatesTags: ["Error Formatter"],
      }),
      getApiV2Prompts: build.query<
        GetApiV2PromptsApiResponse,
        GetApiV2PromptsApiArg
      >({
        query: () => ({ url: `/api/v2/prompts` }),
        providesTags: ["Prompts"],
      }),
      getApiV2PromptsByName: build.query<
        GetApiV2PromptsByNameApiResponse,
        GetApiV2PromptsByNameApiArg
      >({
        query: (queryArg) => ({ url: `/api/v2/prompts/${queryArg.name}` }),
        providesTags: ["Prompts"],
      }),
      postApiV2PromptsByNameGenerate: build.mutation<
        PostApiV2PromptsByNameGenerateApiResponse,
        PostApiV2PromptsByNameGenerateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/prompts/${queryArg.name}/generate`,
          method: "POST",
          body: queryArg.generatePromptRequest,
        }),
        invalidatesTags: ["Prompts"],
      }),
      postApiV2Skills: build.mutation<
        PostApiV2SkillsApiResponse,
        PostApiV2SkillsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/skills`,
          method: "POST",
          body: queryArg.skillPackageUpload,
        }),
        invalidatesTags: ["Skills"],
      }),
      getApiV2Skills: build.query<
        GetApiV2SkillsApiResponse,
        GetApiV2SkillsApiArg
      >({
        query: () => ({ url: `/api/v2/skills` }),
        providesTags: ["Skills"],
      }),
      putApiV2SkillsById: build.mutation<
        PutApiV2SkillsByIdApiResponse,
        PutApiV2SkillsByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/skills/${queryArg.id}`,
          method: "PUT",
          body: queryArg.skillPackageUpload,
        }),
        invalidatesTags: ["Skills"],
      }),
      deleteApiV2SkillsById: build.mutation<
        DeleteApiV2SkillsByIdApiResponse,
        DeleteApiV2SkillsByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/skills/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Skills"],
      }),
      getApiV2SkillsById: build.query<
        GetApiV2SkillsByIdApiResponse,
        GetApiV2SkillsByIdApiArg
      >({
        query: (queryArg) => ({ url: `/api/v2/skills/${queryArg.id}` }),
        providesTags: ["Skills"],
      }),
      getApiV2SkillsByIdArchive: build.query<
        GetApiV2SkillsByIdArchiveApiResponse,
        GetApiV2SkillsByIdArchiveApiArg
      >({
        query: (queryArg) => ({ url: `/api/v2/skills/${queryArg.id}/archive` }),
        providesTags: ["Skills"],
      }),
      getApiV2Projects: build.query<
        GetApiV2ProjectsApiResponse,
        GetApiV2ProjectsApiArg
      >({
        query: () => ({ url: `/api/v2/projects` }),
        providesTags: ["Projects"],
      }),
      postApiV2Projects: build.mutation<
        PostApiV2ProjectsApiResponse,
        PostApiV2ProjectsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects`,
          method: "POST",
          body: queryArg.createProjectRequest,
        }),
        invalidatesTags: ["Projects"],
      }),
      getApiV2ProjectsByIdExecutionTypes: build.query<
        GetApiV2ProjectsByIdExecutionTypesApiResponse,
        GetApiV2ProjectsByIdExecutionTypesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.id}/execution-types`,
        }),
        providesTags: ["Projects"],
      }),
      getApiV2ProjectsById: build.query<
        GetApiV2ProjectsByIdApiResponse,
        GetApiV2ProjectsByIdApiArg
      >({
        query: (queryArg) => ({ url: `/api/v2/projects/${queryArg.id}` }),
        providesTags: ["Projects"],
      }),
      putApiV2ProjectsById: build.mutation<
        PutApiV2ProjectsByIdApiResponse,
        PutApiV2ProjectsByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.id}`,
          method: "PUT",
          body: queryArg.updateProjectRequest,
        }),
        invalidatesTags: ["Projects"],
      }),
      deleteApiV2ProjectsById: build.mutation<
        DeleteApiV2ProjectsByIdApiResponse,
        DeleteApiV2ProjectsByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Projects"],
      }),
      getApiV2ProjectsByProjectIdDashboard: build.query<
        GetApiV2ProjectsByProjectIdDashboardApiResponse,
        GetApiV2ProjectsByProjectIdDashboardApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/dashboard`,
          params: {
            period: queryArg.period,
            type: queryArg["type"],
            granularity: queryArg.granularity,
            dateFrom: queryArg.dateFrom,
            dateTo: queryArg.dateTo,
          },
        }),
        providesTags: ["Projects"],
      }),
      postApiV2UploadCtrfReport: build.mutation<
        PostApiV2UploadCtrfReportApiResponse,
        PostApiV2UploadCtrfReportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload-ctrf-report`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["CTRF"],
      }),
      postApiV2UploadCtrfReportApiKey: build.mutation<
        PostApiV2UploadCtrfReportApiKeyApiResponse,
        PostApiV2UploadCtrfReportApiKeyApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload-ctrf-report-api-key`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["CTRF"],
      }),
      postApiV2UploadGenerateKey: build.mutation<
        PostApiV2UploadGenerateKeyApiResponse,
        PostApiV2UploadGenerateKeyApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload/generate-key`,
          method: "POST",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Upload API Keys"],
      }),
      getApiV2UploadKeys: build.query<
        GetApiV2UploadKeysApiResponse,
        GetApiV2UploadKeysApiArg
      >({
        query: () => ({ url: `/api/v2/upload/keys` }),
        providesTags: ["Upload API Keys"],
      }),
      deleteApiV2UploadKeysById: build.mutation<
        DeleteApiV2UploadKeysByIdApiResponse,
        DeleteApiV2UploadKeysByIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/upload/keys/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Upload API Keys"],
      }),
      getApiV2AnalysisExport: build.query<
        GetApiV2AnalysisExportApiResponse,
        GetApiV2AnalysisExportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/analysis-export`,
          params: {
            projectId: queryArg.projectId,
            dateFrom: queryArg.dateFrom,
            dateTo: queryArg.dateTo,
          },
        }),
        providesTags: ["Exports"],
      }),
      postApiV2ReportsPdfExport: build.mutation<
        PostApiV2ReportsPdfExportApiResponse,
        PostApiV2ReportsPdfExportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/reports/pdf-export`,
          method: "POST",
          body: queryArg.pdfExportRequest,
        }),
        invalidatesTags: ["Reports", "Exports"],
      }),
      getApiV2ProjectsByProjectIdScenarioTags: build.query<
        GetApiV2ProjectsByProjectIdScenarioTagsApiResponse,
        GetApiV2ProjectsByProjectIdScenarioTagsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags`,
        }),
        providesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTags: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      patchApiV2ProjectsByProjectIdScenarioTagsAndTagId: build.mutation<
        PatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdApiResponse,
        PatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/${queryArg.tagId}`,
          method: "PATCH",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTagsDeletionPreview: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/deletion/preview`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTagsDeletion: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/deletion`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTagsDeletionUndo: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/deletion/undo`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTagsInline: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsInlineApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsInlineApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/inline`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      putApiV2ProjectsByProjectIdScenarioTagsAssignment: build.mutation<
        PutApiV2ProjectsByProjectIdScenarioTagsAssignmentApiResponse,
        PutApiV2ProjectsByProjectIdScenarioTagsAssignmentApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/assignment`,
          method: "PUT",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ProjectsByProjectIdScenarioTagsSelectionCounts: build.mutation<
        PostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsApiResponse,
        PostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/scenario-tags/selection-counts`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenariosByScenarioIdSpecLinks: build.mutation<
        PostApiV2TestScenariosByScenarioIdSpecLinksApiResponse,
        PostApiV2TestScenariosByScenarioIdSpecLinksApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/spec-links`,
          method: "POST",
          body: queryArg.testScenarioSpecLinkBody,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosByScenarioIdSpecLinks: build.query<
        GetApiV2TestScenariosByScenarioIdSpecLinksApiResponse,
        GetApiV2TestScenariosByScenarioIdSpecLinksApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/spec-links`,
          params: {
            projectId: queryArg.projectId,
            page: queryArg.page,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      patchApiV2TestScenariosByScenarioId: build.mutation<
        PatchApiV2TestScenariosByScenarioIdApiResponse,
        PatchApiV2TestScenariosByScenarioIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}`,
          method: "PATCH",
          body: queryArg.updateTestScenarioRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosByScenarioId: build.query<
        GetApiV2TestScenariosByScenarioIdApiResponse,
        GetApiV2TestScenariosByScenarioIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestScenariosByScenarioId: build.mutation<
        DeleteApiV2TestScenariosByScenarioIdApiResponse,
        DeleteApiV2TestScenariosByScenarioIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenariosByScenarioIdSteps: build.mutation<
        PostApiV2TestScenariosByScenarioIdStepsApiResponse,
        PostApiV2TestScenariosByScenarioIdStepsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/steps`,
          method: "POST",
          body: queryArg.appendTestScenarioStepRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      patchApiV2TestScenariosByScenarioIdStepsAndStepId: build.mutation<
        PatchApiV2TestScenariosByScenarioIdStepsAndStepIdApiResponse,
        PatchApiV2TestScenariosByScenarioIdStepsAndStepIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/steps/${queryArg.stepId}`,
          method: "PATCH",
          body: queryArg.updateTestScenarioStepRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestScenariosByScenarioIdStepsAndStepId: build.mutation<
        DeleteApiV2TestScenariosByScenarioIdStepsAndStepIdApiResponse,
        DeleteApiV2TestScenariosByScenarioIdStepsAndStepIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/steps/${queryArg.stepId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      putApiV2TestScenariosByScenarioIdStepsOrder: build.mutation<
        PutApiV2TestScenariosByScenarioIdStepsOrderApiResponse,
        PutApiV2TestScenariosByScenarioIdStepsOrderApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/steps/order`,
          method: "PUT",
          body: queryArg.reorderTestScenarioStepsRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecId: build.mutation<
        DeleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecIdApiResponse,
        DeleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/spec-links/${queryArg.specId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosByScenarioIdResults: build.query<
        GetApiV2TestScenariosByScenarioIdResultsApiResponse,
        GetApiV2TestScenariosByScenarioIdResultsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/results`,
          params: {
            projectId: queryArg.projectId,
            page: queryArg.page,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosByScenarioIdIssues: build.query<
        GetApiV2TestScenariosByScenarioIdIssuesApiResponse,
        GetApiV2TestScenariosByScenarioIdIssuesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/${queryArg.scenarioId}/issues`,
          params: {
            projectId: queryArg.projectId,
            page: queryArg.page,
            limit: queryArg.limit,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenarios: build.mutation<
        PostApiV2TestScenariosApiResponse,
        PostApiV2TestScenariosApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios`,
          method: "POST",
          body: queryArg.createTestScenarioRequest,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenarios: build.query<
        GetApiV2TestScenariosApiResponse,
        GetApiV2TestScenariosApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios`,
          params: {
            projectId: queryArg.projectId,
            page: queryArg.page,
            limit: queryArg.limit,
            search: queryArg.search,
            createdById: queryArg.createdById,
            tagIds: queryArg.tagIds,
            createdByIds: queryArg.createdByIds,
            priority: queryArg.priority,
            sort: queryArg.sort,
            timeZone: queryArg.timeZone,
            sortField: queryArg.sortField,
            sortDirection: queryArg.sortDirection,
            scenarioKey: queryArg.scenarioKey,
            title: queryArg.title,
            details: queryArg.details,
            folder: queryArg.folder,
            createdBy: queryArg.createdBy,
            folderId: queryArg.folderId,
            includeDescendants: queryArg.includeDescendants,
            suiteId: queryArg.suiteId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosAuthors: build.query<
        GetApiV2TestScenariosAuthorsApiResponse,
        GetApiV2TestScenariosAuthorsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/authors`,
          params: {
            projectId: queryArg.projectId,
            search: queryArg.search,
            tagIds: queryArg.tagIds,
            priority: queryArg.priority,
            scenarioKey: queryArg.scenarioKey,
            title: queryArg.title,
            details: queryArg.details,
            folder: queryArg.folder,
            createdBy: queryArg.createdBy,
            folderId: queryArg.folderId,
            includeDescendants: queryArg.includeDescendants,
            suiteId: queryArg.suiteId,
            period: queryArg.period,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosAutomationCoverage: build.query<
        GetApiV2TestScenariosAutomationCoverageApiResponse,
        GetApiV2TestScenariosAutomationCoverageApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/automation-coverage`,
          params: {
            projectId: queryArg.projectId,
            folderId: queryArg.folderId,
            includeDescendants: queryArg.includeDescendants,
            suiteId: queryArg.suiteId,
            priority: queryArg.priority,
            tagIds: queryArg.tagIds,
            createdByIds: queryArg.createdByIds,
            period: queryArg.period,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosPriorityCounts: build.query<
        GetApiV2TestScenariosPriorityCountsApiResponse,
        GetApiV2TestScenariosPriorityCountsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/priority-counts`,
          params: {
            projectId: queryArg.projectId,
            search: queryArg.search,
            createdById: queryArg.createdById,
            tagIds: queryArg.tagIds,
            createdByIds: queryArg.createdByIds,
            scenarioKey: queryArg.scenarioKey,
            title: queryArg.title,
            details: queryArg.details,
            folder: queryArg.folder,
            createdBy: queryArg.createdBy,
            folderId: queryArg.folderId,
            includeDescendants: queryArg.includeDescendants,
            suiteId: queryArg.suiteId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenariosSelection: build.query<
        GetApiV2TestScenariosSelectionApiResponse,
        GetApiV2TestScenariosSelectionApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/selection`,
          params: {
            projectId: queryArg.projectId,
            search: queryArg.search,
            createdById: queryArg.createdById,
            tagIds: queryArg.tagIds,
            createdByIds: queryArg.createdByIds,
            priority: queryArg.priority,
            scenarioKey: queryArg.scenarioKey,
            title: queryArg.title,
            details: queryArg.details,
            folder: queryArg.folder,
            createdBy: queryArg.createdBy,
            folderId: queryArg.folderId,
            includeDescendants: queryArg.includeDescendants,
            suiteId: queryArg.suiteId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestScenarioFolders: build.query<
        GetApiV2TestScenarioFoldersApiResponse,
        GetApiV2TestScenarioFoldersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenario-folders`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenarioFolders: build.mutation<
        PostApiV2TestScenarioFoldersApiResponse,
        PostApiV2TestScenarioFoldersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenario-folders`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      patchApiV2TestScenarioFoldersByFolderId: build.mutation<
        PatchApiV2TestScenarioFoldersByFolderIdApiResponse,
        PatchApiV2TestScenarioFoldersByFolderIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenario-folders/${queryArg.folderId}`,
          method: "PATCH",
          body: queryArg.body,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestScenarioFoldersByFolderId: build.mutation<
        DeleteApiV2TestScenarioFoldersByFolderIdApiResponse,
        DeleteApiV2TestScenarioFoldersByFolderIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenario-folders/${queryArg.folderId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenarioFoldersRestoration: build.mutation<
        PostApiV2TestScenarioFoldersRestorationApiResponse,
        PostApiV2TestScenarioFoldersRestorationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenario-folders/restoration`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestScenariosFolderRestoration: build.mutation<
        PostApiV2TestScenariosFolderRestorationApiResponse,
        PostApiV2TestScenariosFolderRestorationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/folder-restoration`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestSuites: build.query<
        GetApiV2TestSuitesApiResponse,
        GetApiV2TestSuitesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuites: build.mutation<
        PostApiV2TestSuitesApiResponse,
        PostApiV2TestSuitesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      getApiV2TestSuitesOptions: build.query<
        GetApiV2TestSuitesOptionsApiResponse,
        GetApiV2TestSuitesOptionsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/options`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      getApiV2TestSuitesBySuiteId: build.query<
        GetApiV2TestSuitesBySuiteIdApiResponse,
        GetApiV2TestSuitesBySuiteIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Test Scenarios"],
      }),
      patchApiV2TestSuitesBySuiteId: build.mutation<
        PatchApiV2TestSuitesBySuiteIdApiResponse,
        PatchApiV2TestSuitesBySuiteIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}`,
          method: "PATCH",
          body: queryArg.body,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestSuitesBySuiteId: build.mutation<
        DeleteApiV2TestSuitesBySuiteIdApiResponse,
        DeleteApiV2TestSuitesBySuiteIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuitesBySuiteIdMembers: build.mutation<
        PostApiV2TestSuitesBySuiteIdMembersApiResponse,
        PostApiV2TestSuitesBySuiteIdMembersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}/members`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      deleteApiV2TestSuitesBySuiteIdMembers: build.mutation<
        DeleteApiV2TestSuitesBySuiteIdMembersApiResponse,
        DeleteApiV2TestSuitesBySuiteIdMembersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}/members`,
          method: "DELETE",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuitesBySuiteIdMembershipChanges: build.mutation<
        PostApiV2TestSuitesBySuiteIdMembershipChangesApiResponse,
        PostApiV2TestSuitesBySuiteIdMembershipChangesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}/membership-changes`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuitesBySuiteIdMembershipRestoration: build.mutation<
        PostApiV2TestSuitesBySuiteIdMembershipRestorationApiResponse,
        PostApiV2TestSuitesBySuiteIdMembershipRestorationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}/membership-restoration`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuitesMoves: build.mutation<
        PostApiV2TestSuitesMovesApiResponse,
        PostApiV2TestSuitesMovesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/moves`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2TestSuitesMoveRestoration: build.mutation<
        PostApiV2TestSuitesMoveRestorationApiResponse,
        PostApiV2TestSuitesMoveRestorationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/move-restoration`,
          method: "POST",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      putApiV2TestSuitesBySuiteIdMembersOrder: build.mutation<
        PutApiV2TestSuitesBySuiteIdMembersOrderApiResponse,
        PutApiV2TestSuitesBySuiteIdMembersOrderApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-suites/${queryArg.suiteId}/members/order`,
          method: "PUT",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      patchApiV2TestScenariosBulkFolder: build.mutation<
        PatchApiV2TestScenariosBulkFolderApiResponse,
        PatchApiV2TestScenariosBulkFolderApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/test-scenarios/bulk-folder`,
          method: "PATCH",
          body: queryArg.body,
        }),
        invalidatesTags: ["Test Scenarios"],
      }),
      postApiV2ManualTestRuns: build.mutation<
        PostApiV2ManualTestRunsApiResponse,
        PostApiV2ManualTestRunsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs`,
          method: "POST",
          body: queryArg.manualTestRunCreateRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      getApiV2ManualTestRuns: build.query<
        GetApiV2ManualTestRunsApiResponse,
        GetApiV2ManualTestRunsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs`,
          params: {
            projectId: queryArg.projectId,
            page: queryArg.page,
            limit: queryArg.limit,
            search: queryArg.search,
            show: queryArg.show,
            period: queryArg.period,
            timeZone: queryArg.timeZone,
            dateFrom: queryArg.dateFrom,
            dateTo: queryArg.dateTo,
          },
        }),
        providesTags: ["Manual Test Runs", "Manual Test Run History"],
      }),
      getApiV2ManualTestRunsByRunId: build.query<
        GetApiV2ManualTestRunsByRunIdApiResponse,
        GetApiV2ManualTestRunsByRunIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}`,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        providesTags: ["Manual Test Runs", "Manual Test Run Detail"],
      }),
      deleteApiV2ManualTestRunsByRunId: build.mutation<
        DeleteApiV2ManualTestRunsByRunIdApiResponse,
        DeleteApiV2ManualTestRunsByRunIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}`,
          method: "DELETE",
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      putApiV2ManualTestRunsByRunIdDetails: build.mutation<
        PutApiV2ManualTestRunsByRunIdDetailsApiResponse,
        PutApiV2ManualTestRunsByRunIdDetailsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/details`,
          method: "PUT",
          body: queryArg.manualTestRunDetailsRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      patchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidence:
        build.mutation<
          PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidenceApiResponse,
          PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidenceApiArg
        >({
          query: (queryArg) => ({
            url: `/api/v2/manual-test-runs/${queryArg.runId}/scenarios/${queryArg.scenarioId}/evidence`,
            method: "PATCH",
            body: queryArg.manualTestRunScenarioEvidenceRequest,
            params: {
              projectId: queryArg.projectId,
            },
          }),
          invalidatesTags: [
            "Manual Test Runs",
            "Manual Test Run History",
            "Manual Test Run Detail",
          ],
        }),
      putApiV2ManualTestRunsByRunIdScenariosOrder: build.mutation<
        PutApiV2ManualTestRunsByRunIdScenariosOrderApiResponse,
        PutApiV2ManualTestRunsByRunIdScenariosOrderApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/scenarios/order`,
          method: "PUT",
          body: queryArg.manualTestRunScenarioOrderRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      postApiV2ManualTestRunsByRunIdScenariosBulk: build.mutation<
        PostApiV2ManualTestRunsByRunIdScenariosBulkApiResponse,
        PostApiV2ManualTestRunsByRunIdScenariosBulkApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/scenarios/bulk`,
          method: "POST",
          body: queryArg.manualTestRunScenarioBulkRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      putApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResult: build.mutation<
        PutApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResultApiResponse,
        PutApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResultApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/scenarios/${queryArg.scenarioId}/result`,
          method: "PUT",
          body: queryArg.manualTestRunScenarioResultRequest,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      patchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssignee:
        build.mutation<
          PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssigneeApiResponse,
          PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssigneeApiArg
        >({
          query: (queryArg) => ({
            url: `/api/v2/manual-test-runs/${queryArg.runId}/scenarios/${queryArg.scenarioId}/assignee`,
            method: "PATCH",
            body: queryArg.manualTestRunScenarioAssigneeRequest,
            params: {
              projectId: queryArg.projectId,
            },
          }),
          invalidatesTags: [
            "Manual Test Runs",
            "Manual Test Run History",
            "Manual Test Run Detail",
          ],
        }),
      postApiV2ManualTestRunsByRunIdComplete: build.mutation<
        PostApiV2ManualTestRunsByRunIdCompleteApiResponse,
        PostApiV2ManualTestRunsByRunIdCompleteApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/complete`,
          method: "POST",
          body: queryArg.body,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      postApiV2ManualTestRunsByRunIdReopen: build.mutation<
        PostApiV2ManualTestRunsByRunIdReopenApiResponse,
        PostApiV2ManualTestRunsByRunIdReopenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/manual-test-runs/${queryArg.runId}/reopen`,
          method: "POST",
          body: queryArg.body,
          params: {
            projectId: queryArg.projectId,
          },
        }),
        invalidatesTags: [
          "Manual Test Runs",
          "Manual Test Run History",
          "Manual Test Run Detail",
        ],
      }),
      getApiV2ProjectsByProjectIdManualRunEnvironmentProfiles: build.query<
        GetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiResponse,
        GetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/manual-run-environment-profiles`,
        }),
        providesTags: ["Manual Run Environment Profiles"],
      }),
      postApiV2ProjectsByProjectIdManualRunEnvironmentProfiles: build.mutation<
        PostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiResponse,
        PostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v2/projects/${queryArg.projectId}/manual-run-environment-profiles`,
          method: "POST",
          body: queryArg.manualRunEnvironmentProfileCreateRequest,
        }),
        invalidatesTags: ["Manual Run Environment Profiles"],
      }),
      patchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileId:
        build.mutation<
          PatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiResponse,
          PatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiArg
        >({
          query: (queryArg) => ({
            url: `/api/v2/projects/${queryArg.projectId}/manual-run-environment-profiles/${queryArg.profileId}`,
            method: "PATCH",
            body: queryArg.manualRunEnvironmentProfileUpdateRequest,
          }),
          invalidatesTags: ["Manual Run Environment Profiles"],
        }),
      deleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileId:
        build.mutation<
          DeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiResponse,
          DeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiArg
        >({
          query: (queryArg) => ({
            url: `/api/v2/projects/${queryArg.projectId}/manual-run-environment-profiles/${queryArg.profileId}`,
            method: "DELETE",
          }),
          invalidatesTags: ["Manual Run Environment Profiles"],
        }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as generatedApi };
export type GetApiV2StatusApiResponse =
  /** status 200 Server status */ StatusResponse;
export type GetApiV2StatusApiArg = void;
export type GetApiV2IssuesApiResponse =
  /** status 200 Paginated list of categorized issues with linked-result summaries */ PaginatedIssueList;
export type GetApiV2IssuesApiArg = {
  /** Project ID to filter issues */
  projectId: string;
  category?: ResultCategory;
  name?: string;
  page?: number;
  limit?: number;
};
export type PostApiV2IssuesApiResponse =
  /** status 201 Categorized issue created successfully */ IssueCore;
export type PostApiV2IssuesApiArg = {
  createIssueRequest: CreateIssueRequest;
};
export type GetApiV2IssuesWithStatsApiResponse =
  /** status 200 Paginated list of issues with statistics and derived summaries */ PaginatedIssueStatisticsList;
export type GetApiV2IssuesWithStatsApiArg = {
  /** Project ID to filter issues with statistics */
  projectId: string;
  category?: ResultCategory;
  name?: string;
  page?: number;
  limit?: number;
  statFrom?: string;
  statTo?: string;
  /** Filter issues and statistics by exact execution type */
  type?: string;
};
export type GetApiV2IssuesByIssueIdApiResponse =
  /** status 200 Issue details with derived category summary */ IssueRead;
export type GetApiV2IssuesByIssueIdApiArg = {
  issueId: string;
  /** Project ID used to scope the issue lookup */
  projectId: string;
};
export type PatchApiV2IssuesByIssueIdApiResponse =
  /** status 200 Issue core updated successfully */ IssueCore;
export type PatchApiV2IssuesByIssueIdApiArg = {
  issueId: string;
  updateIssueRequest: UpdateIssueRequest;
};
export type DeleteApiV2IssuesByIssueIdApiResponse =
  /** status 200 Issue and all associated assumptions deleted successfully */ {
    message: string;
    issue: IssueCore;
  };
export type DeleteApiV2IssuesByIssueIdApiArg = {
  issueId: string;
  /** Project ID used to scope the issue lookup */
  projectId: string;
};
export type GetApiV2ResultsApiResponse =
  /** status 200 List of results */ ResultsListResponse;
export type GetApiV2ResultsApiArg = {
  projectId: string;
  tag?: string;
  specId?: string;
  specFile?: string;
  specName?: string;
  environment?: string;
  type?: string;
  status?: string;
  reviewStatus?: string;
  errorMessage?: string;
  issueName?: string;
  /** Filter results by linked assumption confirmation status */
  assumption?: "all" | "confirmed" | "not-confirmed";
  from?: string;
  to?: string;
  dates?: string[];
  page?: number;
  limit?: number;
};
export type GetApiV2ResultsByResultIdApiResponse =
  /** status 200 Result details */ ResultDetail;
export type GetApiV2ResultsByResultIdApiArg = {
  resultId: string;
  /** Project ID used to scope the result lookup */
  projectId: string;
};
export type DeleteApiV2ResultsByResultIdApiResponse = unknown;
export type DeleteApiV2ResultsByResultIdApiArg = {
  resultId: string;
  /** Project ID used to scope the result deletion */
  projectId: string;
};
export type GetApiV2ResultsStatsApiResponse =
  /** status 200 Results statistics */ ResultsStats;
export type GetApiV2ResultsStatsApiArg = {
  projectId: string;
  /** Array of dates in YYYY-MM-DD format to filter results. If not provided, returns stats for all results. */
  dates?: string[];
};
export type PatchApiV2ResultsByResultIdAnalysisApiResponse =
  /** status 200 Result analysis updated successfully */ Result;
export type PatchApiV2ResultsByResultIdAnalysisApiArg = {
  resultId: string;
  updateResultAnalysisRequest: UpdateResultAnalysisRequest;
};
export type PatchApiV2ResultsByResultIdAnalysisFeedbackApiResponse =
  /** status 200 Result analysis feedback updated successfully */ Result;
export type PatchApiV2ResultsByResultIdAnalysisFeedbackApiArg = {
  resultId: string;
  updateResultAnalysisFeedbackRequest: UpdateResultAnalysisFeedbackRequest;
};
export type GetApiV2SpecsBySpecIdApiResponse =
  /** status 200 Spec details */ Spec;
export type GetApiV2SpecsBySpecIdApiArg = {
  specId: string;
  /** Project ID used to scope the spec lookup */
  projectId: string;
};
export type DeleteApiV2SpecsBySpecIdApiResponse = unknown;
export type DeleteApiV2SpecsBySpecIdApiArg = {
  specId: string;
  /** Project ID used to scope the spec deletion */
  projectId: string;
};
export type PostApiV2AssumptionsApiResponse =
  /** status 201 Successfully created assumption */ Assumption;
export type PostApiV2AssumptionsApiArg = {
  createAssumptionRequest: CreateAssumptionRequest;
};
export type PatchApiV2AssumptionsByAssumptionIdApiResponse =
  /** status 200 Successfully updated assumption */ Assumption;
export type PatchApiV2AssumptionsByAssumptionIdApiArg = {
  assumptionId: string;
  updateAssumptionRequest: UpdateAssumptionRequest;
};
export type GetApiV2AssumptionsByAssumptionIdApiResponse =
  /** status 200 Successfully retrieved assumption */ Assumption;
export type GetApiV2AssumptionsByAssumptionIdApiArg = {
  assumptionId: string;
  /** Project ID used to scope the assumption lookup */
  projectId: string;
};
export type DeleteApiV2AssumptionsByAssumptionIdApiResponse = unknown;
export type DeleteApiV2AssumptionsByAssumptionIdApiArg = {
  assumptionId: string;
  /** Project ID used to scope the assumption deletion */
  projectId: string;
};
export type PostApiV2ResultErrorsByResultErrorIdIssueApiResponse =
  /** status 201 Issue created and assigned */ ResultErrorIssueWorkflowResponse;
export type PostApiV2ResultErrorsByResultErrorIdIssueApiArg = {
  resultErrorId: string;
  resultErrorIssueCreateRequest: ResultErrorIssueCreateRequest;
};
export type PatchApiV2ResultErrorsByResultErrorIdIssueApiResponse =
  /** status 200 Confirmed issue updated */ ResultErrorIssueWorkflowResponse;
export type PatchApiV2ResultErrorsByResultErrorIdIssueApiArg = {
  resultErrorId: string;
  resultErrorIssueUpdateRequest: ResultErrorIssueUpdateRequest;
};
export type GetApiV2ResultErrorsByResultErrorIdModalContextApiResponse =
  /** status 200 Modal context retrieved successfully */ ResultErrorModalContext;
export type GetApiV2ResultErrorsByResultErrorIdModalContextApiArg = {
  resultErrorId: string;
  projectId: string;
};
export type PatchApiV2ResultErrorsByResultErrorIdAssignIssueApiResponse =
  /** status 200 Issue assigned successfully */ SuccessResponse;
export type PatchApiV2ResultErrorsByResultErrorIdAssignIssueApiArg = {
  resultErrorId: string;
  assignIssueRequest: AssignIssueRequest;
};
export type PatchApiV2ResultErrorsByResultErrorIdReviewApiResponse =
  /** status 200 Result error reviewed successfully */ SuccessResponse;
export type PatchApiV2ResultErrorsByResultErrorIdReviewApiArg = {
  resultErrorId: string;
};
export type PatchApiV2ResultErrorsBulkReviewApiResponse =
  /** status 200 Bulk review completed successfully */ SuccessResponse;
export type PatchApiV2ResultErrorsBulkReviewApiArg = {
  bulkReviewRequest: BulkReviewRequest;
};
export type PostApiV2ResultErrorsAnalyzeApiResponse =
  /** status 200 Analysis completed successfully */ AnalyzeResultErrorsResponse;
export type PostApiV2ResultErrorsAnalyzeApiArg = {
  analyzeResultErrorsRequest: AnalyzeResultErrorsRequest;
};
export type GetApiV2ResultErrorsByResultErrorIdApiResponse =
  /** status 200 Result error retrieved successfully */ {
    data: ResultError;
  };
export type GetApiV2ResultErrorsByResultErrorIdApiArg = {
  resultErrorId: string;
  /** Project ID used to scope the result-error lookup */
  projectId: string;
};
export type GetApiV2ExecutionsByExecutionIdApiResponse =
  /** status 200 Execution details retrieved successfully */ Execution;
export type GetApiV2ExecutionsByExecutionIdApiArg = {
  executionId: string;
  /** Project ID used to scope the execution lookup */
  projectId: string;
};
export type DeleteApiV2ExecutionsByExecutionIdApiResponse = unknown;
export type DeleteApiV2ExecutionsByExecutionIdApiArg = {
  executionId: string;
  /** Project ID used to scope the execution deletion */
  projectId: string;
};
export type PostApiV2UploadJsonReportApiResponse =
  /** status 201 File report processed successfully */ JsonReportResponse;
export type PostApiV2UploadJsonReportApiArg = {
  body: {
    /** Project ID to associate the report with */
    projectId: string;
    /** JSON test report file to upload */
    report: Blob;
  };
};
export type PostApiV2UploadJsonReportApiKeyApiResponse =
  /** status 201 File report processed successfully with optional AI analysis */ JsonReportResponseWithAnalysis;
export type PostApiV2UploadJsonReportApiKeyApiArg = {
  body: {
    /** JSON test report file to upload (CTRF format) */
    report: Blob;
  };
};
export type GetApiV2UsersApiResponse =
  /** status 200 Active user directory */ ActiveUserDirectoryEntry[];
export type GetApiV2UsersApiArg = void;
export type GetApiV2UsersByUserIdApiResponse =
  /** status 200 User details */ User;
export type GetApiV2UsersByUserIdApiArg = {
  userId: string;
};
export type PatchApiV2UsersByUserIdApiResponse =
  /** status 200 User updated successfully */ User;
export type PatchApiV2UsersByUserIdApiArg = {
  userId: string;
  userUpdateRequest: UserUpdateRequest;
};
export type PatchApiV2UsersByUserIdIntegrationsApiResponse =
  /** status 200 User integrations updated successfully */ User;
export type PatchApiV2UsersByUserIdIntegrationsApiArg = {
  userId: string;
  userIntegrationsUpdateRequest: UserIntegrationsUpdateRequest;
};
export type PostApiV2UsersByUserIdMcpTokenApiResponse =
  /** status 200 MCP token generated successfully */ McpTokenResponse;
export type PostApiV2UsersByUserIdMcpTokenApiArg = {
  userId: string;
};
export type DeleteApiV2UsersByUserIdMcpTokenApiResponse =
  /** status 200 MCP token revoked successfully */ SuccessResponse;
export type DeleteApiV2UsersByUserIdMcpTokenApiArg = {
  userId: string;
};
export type GetApiV2AdminUsersApiResponse =
  /** status 200 User list returned successfully */ AdminManagedUser[];
export type GetApiV2AdminUsersApiArg = void;
export type PostApiV2AdminUsersByUserIdApproveApiResponse =
  /** status 200 User updated successfully */ AdminManagedUser;
export type PostApiV2AdminUsersByUserIdApproveApiArg = {
  userId: string;
};
export type PostApiV2AdminUsersByUserIdSuspendApiResponse =
  /** status 200 User updated successfully */ AdminManagedUser;
export type PostApiV2AdminUsersByUserIdSuspendApiArg = {
  userId: string;
};
export type PostApiV2AdminUsersByUserIdRestoreApiResponse =
  /** status 200 User updated successfully */ AdminManagedUser;
export type PostApiV2AdminUsersByUserIdRestoreApiArg = {
  userId: string;
};
export type PatchApiV2AdminUsersByUserIdRoleApiResponse =
  /** status 200 User role updated successfully */ AdminManagedUser;
export type PatchApiV2AdminUsersByUserIdRoleApiArg = {
  userId: string;
  adminUserRoleUpdateRequest: AdminUserRoleUpdateRequest;
};
export type GetApiV2AuthConfigApiResponse =
  /** status 200 Auth provider configuration */ AuthConfig;
export type GetApiV2AuthConfigApiArg = void;
export type PostApiV2AuthSignupApiResponse =
  /** status 201 User created successfully */ PendingApprovalSignupResponse;
export type PostApiV2AuthSignupApiArg = {
  userSignupRequest: UserSignupRequest;
};
export type PostApiV2AuthLoginApiResponse =
  /** status 200 Login successful or challenge required */
    | UserLoginResponse
    | AuthChallengeResponse;
export type PostApiV2AuthLoginApiArg = {
  userLoginRequest: UserLoginRequest;
};
export type PostApiV2AuthRefreshTokenApiResponse =
  /** status 200 Token refresh successful - returns new access and refresh tokens */ UserLoginResponse;
export type PostApiV2AuthRefreshTokenApiArg = {
  refreshTokenRequest: RefreshTokenRequest;
};
export type PostApiV2AuthLogoutApiResponse =
  /** status 200 Logout completed */ {
    message: string;
  };
export type PostApiV2AuthLogoutApiArg = void;
export type PostApiV2ErrorFormatterApiResponse =
  /** status 200 Error formatted successfully */ ErrorFormatterResponse;
export type PostApiV2ErrorFormatterApiArg = {
  errorFormatterRequest: ErrorFormatterRequest;
};
export type PostApiV2ErrorFormatterResultApiResponse =
  /** status 200 Suggestion generated successfully */ ErrorSuggestionResponse;
export type PostApiV2ErrorFormatterResultApiArg = {
  errorSuggestionRequest: ErrorSuggestionRequest;
};
export type GetApiV2PromptsApiResponse =
  /** status 200 List of available prompts */ PromptsListResponse;
export type GetApiV2PromptsApiArg = void;
export type GetApiV2PromptsByNameApiResponse =
  /** status 200 Prompt configuration */ PromptConfig;
export type GetApiV2PromptsByNameApiArg = {
  name:
    | "developer-code-assistant"
    | "test-portal-assistant"
    | "issue-analysis-assistant"
    | "environment-performance-assistant"
    | "software-documentation-assistant"
    | "tms-workflow-assistant";
};
export type PostApiV2PromptsByNameGenerateApiResponse =
  /** status 200 Generated prompt */ GeneratePromptResponse;
export type PostApiV2PromptsByNameGenerateApiArg = {
  name:
    | "developer-code-assistant"
    | "test-portal-assistant"
    | "issue-analysis-assistant"
    | "environment-performance-assistant"
    | "software-documentation-assistant"
    | "tms-workflow-assistant";
  generatePromptRequest: GeneratePromptRequest;
};
export type PostApiV2SkillsApiResponse =
  /** status 201 Custom skill created */ SkillMetadata;
export type PostApiV2SkillsApiArg = {
  skillPackageUpload: SkillPackageUpload;
};
export type GetApiV2SkillsApiResponse =
  /** status 200 List of available skills */ SkillsListResponse;
export type GetApiV2SkillsApiArg = void;
export type PutApiV2SkillsByIdApiResponse =
  /** status 200 Custom skill replaced */ SkillMetadata;
export type PutApiV2SkillsByIdApiArg = {
  id: string;
  skillPackageUpload: SkillPackageUpload;
};
export type DeleteApiV2SkillsByIdApiResponse = unknown;
export type DeleteApiV2SkillsByIdApiArg = {
  id: string;
};
export type GetApiV2SkillsByIdApiResponse =
  /** status 200 Skill metadata and Markdown preview/source content */ SkillDetailResponse;
export type GetApiV2SkillsByIdApiArg = {
  id: string;
};
export type GetApiV2SkillsByIdArchiveApiResponse =
  /** status 200 Complete portable ZIP skill package */ SkillArchiveDownload;
export type GetApiV2SkillsByIdArchiveApiArg = {
  id: string;
};
export type GetApiV2ProjectsApiResponse =
  /** status 200 List of projects */ Project[];
export type GetApiV2ProjectsApiArg = void;
export type PostApiV2ProjectsApiResponse =
  /** status 201 Project created successfully */ Project;
export type PostApiV2ProjectsApiArg = {
  createProjectRequest: CreateProjectRequest;
};
export type GetApiV2ProjectsByIdExecutionTypesApiResponse =
  /** status 200 Project execution types */ ProjectExecutionTypes;
export type GetApiV2ProjectsByIdExecutionTypesApiArg = {
  id: string;
};
export type GetApiV2ProjectsByIdApiResponse =
  /** status 200 Project details */ Project;
export type GetApiV2ProjectsByIdApiArg = {
  id: string;
};
export type PutApiV2ProjectsByIdApiResponse =
  /** status 200 Project updated successfully */ Project;
export type PutApiV2ProjectsByIdApiArg = {
  id: string;
  updateProjectRequest: UpdateProjectRequest;
};
export type DeleteApiV2ProjectsByIdApiResponse = unknown;
export type DeleteApiV2ProjectsByIdApiArg = {
  id: string;
};
export type GetApiV2ProjectsByProjectIdDashboardApiResponse =
  /** status 200 Dashboard data retrieved successfully */ DashboardResponse;
export type GetApiV2ProjectsByProjectIdDashboardApiArg = {
  /** The unique identifier of the project */
  projectId: string;
  /** Number of days to include in history (default 30) */
  period?: string;
  /** Filter by execution type */
  type?: string;
  /** Aggregation level for history data (daily, weekly, monthly). Defaults to daily for short periods, weekly for long periods. */
  granularity?: "daily" | "weekly" | "monthly";
  /** Inclusive start date in YYYY-MM-DD format */
  dateFrom?: string;
  /** Inclusive end date in YYYY-MM-DD format */
  dateTo?: string;
};
export type PostApiV2UploadCtrfReportApiResponse =
  /** status 201 CTRF report file processed successfully */ CtrfReportResponse;
export type PostApiV2UploadCtrfReportApiArg = {
  body: {
    /** CTRF report JSON file to upload */
    report?: Blob;
    /** Project ID to associate the report with */
    projectId: string;
  };
};
export type PostApiV2UploadCtrfReportApiKeyApiResponse =
  /** status 201 CTRF report file processed successfully */ CtrfReportResponse;
export type PostApiV2UploadCtrfReportApiKeyApiArg = {
  body: {
    /** CTRF report JSON file to upload */
    report?: Blob;
  };
};
export type PostApiV2UploadGenerateKeyApiResponse =
  /** status 200 API key generated successfully. The plain text key is returned - save it securely as it will not be shown again. */ GenerateApiKeyResponse;
export type PostApiV2UploadGenerateKeyApiArg = {
  /** The UUID of the project to generate an API key for */
  projectId: string;
};
export type GetApiV2UploadKeysApiResponse =
  /** status 200 List of API keys for the authenticated user */ ListApiKeysResponse;
export type GetApiV2UploadKeysApiArg = void;
export type DeleteApiV2UploadKeysByIdApiResponse =
  /** status 200 API key revoked successfully */ RevokeApiKeyResponse;
export type DeleteApiV2UploadKeysByIdApiArg = {
  /** The UUID of the API key to revoke */
  id: string;
};
export type GetApiV2AnalysisExportApiResponse =
  /** status 200 JSONL export file */ string;
export type GetApiV2AnalysisExportApiArg = {
  projectId: string;
  /** Start date/time (ISO) */
  dateFrom: string;
  /** End date/time (ISO) */
  dateTo: string;
};
export type PostApiV2ReportsPdfExportApiResponse =
  /** status 200 PDF export stream. When includeAiInsights is true, the PDF may include an AI Insights section embedded in the document. */ Blob;
export type PostApiV2ReportsPdfExportApiArg = {
  pdfExportRequest: PdfExportRequest;
};
export type GetApiV2ProjectsByProjectIdScenarioTagsApiResponse =
  /** status 200 Project tags with usage */ ManagedScenarioTag[];
export type GetApiV2ProjectsByProjectIdScenarioTagsApiArg = {
  projectId: string;
};
export type PostApiV2ProjectsByProjectIdScenarioTagsApiResponse =
  /** status 201 Created tag */ ManagedScenarioTag;
export type PostApiV2ProjectsByProjectIdScenarioTagsApiArg = {
  projectId: string;
  body: {
    name: string;
    description?: string;
  };
};
export type PatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdApiResponse =
  /** status 200 Updated tag */ ManagedScenarioTag;
export type PatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdApiArg = {
  projectId: string;
  tagId: string;
  body: {
    name: string;
    description?: string;
  };
};
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewApiResponse =
  /** status 200 Tag deletion operation */ {
    affectedCount: number;
    revision: string;
  };
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewApiArg = {
  projectId: string;
  body: {
    tagIds: string[];
  };
};
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionApiResponse =
  /** status 200 Tag deletion operation */ {
    operationId: string;
  };
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionApiArg = {
  projectId: string;
  body: {
    tagIds: string[];
    revision: string;
    operationId: string;
  };
};
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoApiResponse =
  unknown;
export type PostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoApiArg = {
  projectId: string;
  body: {
    operationId: string;
  };
};
export type PostApiV2ProjectsByProjectIdScenarioTagsInlineApiResponse =
  /** status 200 Current tag */ ScenarioTagSummary;
export type PostApiV2ProjectsByProjectIdScenarioTagsInlineApiArg = {
  projectId: string;
  body: {
    name: string;
  };
};
export type PutApiV2ProjectsByProjectIdScenarioTagsAssignmentApiResponse =
  /** status 200 Current tag */ ScenarioTagSummary;
export type PutApiV2ProjectsByProjectIdScenarioTagsAssignmentApiArg = {
  projectId: string;
  body:
    | {
        scenarioIds: string[];
        present: boolean;
        tagId: string;
      }
    | {
        scenarioIds: string[];
        present: true;
        name: string;
      };
};
export type PostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsApiResponse =
  /** status 200 Assigned scenarios per tag */ {
    [key: string]: number;
  };
export type PostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsApiArg = {
  projectId: string;
  body: {
    scenarioIds: string[];
  };
};
export type PostApiV2TestScenariosByScenarioIdSpecLinksApiResponse =
  /** status 201 Test scenario Spec link created */ TestScenarioSpecLinkResponse;
export type PostApiV2TestScenariosByScenarioIdSpecLinksApiArg = {
  scenarioId: string;
  projectId: string;
  testScenarioSpecLinkBody: TestScenarioSpecLinkBody;
};
export type GetApiV2TestScenariosByScenarioIdSpecLinksApiResponse =
  /** status 200 Paginated linked Specs */ TestScenarioSpecLinkListResponse;
export type GetApiV2TestScenariosByScenarioIdSpecLinksApiArg = {
  scenarioId: string;
  projectId: string;
  page?: number;
  limit?: number;
};
export type PatchApiV2TestScenariosByScenarioIdApiResponse =
  /** status 200 Updated test scenario details */ TestScenario;
export type PatchApiV2TestScenariosByScenarioIdApiArg = {
  scenarioId: string;
  projectId: string;
  updateTestScenarioRequest: UpdateTestScenarioRequest;
};
export type GetApiV2TestScenariosByScenarioIdApiResponse =
  /** status 200 Test scenario details */ TestScenario;
export type GetApiV2TestScenariosByScenarioIdApiArg = {
  scenarioId: string;
  projectId: string;
};
export type DeleteApiV2TestScenariosByScenarioIdApiResponse = unknown;
export type DeleteApiV2TestScenariosByScenarioIdApiArg = {
  scenarioId: string;
  projectId: string;
};
export type PostApiV2TestScenariosByScenarioIdStepsApiResponse =
  /** status 201 Step appended; complete scenario returned */ TestScenario;
export type PostApiV2TestScenariosByScenarioIdStepsApiArg = {
  scenarioId: string;
  projectId: string;
  appendTestScenarioStepRequest: AppendTestScenarioStepRequest;
};
export type PatchApiV2TestScenariosByScenarioIdStepsAndStepIdApiResponse =
  /** status 200 Step updated; complete scenario returned */ TestScenario;
export type PatchApiV2TestScenariosByScenarioIdStepsAndStepIdApiArg = {
  scenarioId: string;
  stepId: string;
  projectId: string;
  updateTestScenarioStepRequest: UpdateTestScenarioStepRequest;
};
export type DeleteApiV2TestScenariosByScenarioIdStepsAndStepIdApiResponse =
  /** status 200 Step deleted; complete scenario returned */ TestScenario;
export type DeleteApiV2TestScenariosByScenarioIdStepsAndStepIdApiArg = {
  scenarioId: string;
  stepId: string;
  projectId: string;
};
export type PutApiV2TestScenariosByScenarioIdStepsOrderApiResponse =
  /** status 200 Steps reordered; complete scenario returned */ TestScenario;
export type PutApiV2TestScenariosByScenarioIdStepsOrderApiArg = {
  scenarioId: string;
  projectId: string;
  reorderTestScenarioStepsRequest: ReorderTestScenarioStepsRequest;
};
export type DeleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecIdApiResponse =
  unknown;
export type DeleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecIdApiArg = {
  scenarioId: string;
  specId: string;
  projectId: string;
};
export type GetApiV2TestScenariosByScenarioIdResultsApiResponse =
  /** status 200 Paginated scenario Result evidence */ TestScenarioResultsResponse;
export type GetApiV2TestScenariosByScenarioIdResultsApiArg = {
  scenarioId: string;
  projectId: string;
  page?: number;
  limit?: number;
};
export type GetApiV2TestScenariosByScenarioIdIssuesApiResponse =
  /** status 200 Paginated scenario Issue evidence */ TestScenarioIssuesResponse;
export type GetApiV2TestScenariosByScenarioIdIssuesApiArg = {
  scenarioId: string;
  projectId: string;
  page?: number;
  limit?: number;
};
export type PostApiV2TestScenariosApiResponse =
  /** status 201 Test scenario created */ TestScenario;
export type PostApiV2TestScenariosApiArg = {
  createTestScenarioRequest: CreateTestScenarioRequest;
};
export type GetApiV2TestScenariosApiResponse =
  /** status 200 Paginated test scenarios */ TestScenarioListResponse;
export type GetApiV2TestScenariosApiArg = {
  projectId: string;
  page?: number;
  limit?: number;
  search?: string;
  createdById?: string;
  tagIds?: string;
  createdByIds?: string;
  priority?: string;
  sort?: "recently_created" | "recently_updated" | "title_asc";
  timeZone?: string;
  sortField?:
    | "scenarioKey"
    | "title"
    | "details"
    | "folder"
    | "createdBy"
    | "createdAt"
    | "updatedAt";
  sortDirection?: "asc" | "desc";
  scenarioKey?: string;
  title?: string;
  details?: string;
  folder?: string;
  createdBy?: string;
  folderId?: string | "unfiled";
  includeDescendants?: boolean;
  suiteId?: string;
};
export type GetApiV2TestScenariosAuthorsApiResponse =
  /** status 200 Scenario catalog lookup succeeded */ TestScenarioAuthorsResponse;
export type GetApiV2TestScenariosAuthorsApiArg = {
  projectId: string;
  search?: string;
  tagIds?: string;
  priority?: string;
  scenarioKey?: string;
  title?: string;
  details?: string;
  folder?: string;
  createdBy?: string;
  folderId?: string | "unfiled";
  includeDescendants?: boolean;
  suiteId?: string;
  period?: string;
};
export type GetApiV2TestScenariosAutomationCoverageApiResponse =
  /** status 200 Scenario catalog lookup succeeded */ AutomationCoverage;
export type GetApiV2TestScenariosAutomationCoverageApiArg = {
  projectId: string;
  folderId?: string | "unfiled";
  includeDescendants?: boolean;
  suiteId?: string;
  priority?: string;
  tagIds?: string;
  createdByIds?: string;
  period?: string;
};
export type GetApiV2TestScenariosPriorityCountsApiResponse =
  /** status 200 Scenario catalog lookup succeeded */ TestScenarioPriorityCountsResponse;
export type GetApiV2TestScenariosPriorityCountsApiArg = {
  projectId: string;
  search?: string;
  createdById?: string;
  tagIds?: string;
  createdByIds?: string;
  scenarioKey?: string;
  title?: string;
  details?: string;
  folder?: string;
  createdBy?: string;
  folderId?: string | "unfiled";
  includeDescendants?: boolean;
  suiteId?: string;
};
export type GetApiV2TestScenariosSelectionApiResponse =
  /** status 200 Scenario catalog lookup succeeded */ TestScenarioSelectionResponse;
export type GetApiV2TestScenariosSelectionApiArg = {
  projectId: string;
  search?: string;
  createdById?: string;
  tagIds?: string;
  createdByIds?: string;
  priority?: string;
  scenarioKey?: string;
  title?: string;
  details?: string;
  folder?: string;
  createdBy?: string;
  folderId?: string | "unfiled";
  includeDescendants?: boolean;
  suiteId?: string;
};
export type GetApiV2TestScenarioFoldersApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    projectId: string;
    parentId: string | null;
    name: string;
    description: string | null;
    position: number;
    createdAt: string;
    updatedAt: string;
    scenarioCount: number;
    _count: {
      scenarios: number;
    };
    children: any[];
  }[];
export type GetApiV2TestScenarioFoldersApiArg = {
  projectId: string;
};
export type PostApiV2TestScenarioFoldersApiResponse =
  /** status 201 Organization operation succeeded */ {
    id: string;
    projectId: string;
    parentId: string | null;
    name: string;
    description: string | null;
    position: number;
    createdAt: string;
    updatedAt: string;
  };
export type PostApiV2TestScenarioFoldersApiArg = {
  body: {
    projectId: string;
    name: string;
    /** Optional folder description. Omission leaves it unchanged; null or blank clears it. */
    description?: string | null;
    parentId?: string | null;
    position?: number;
  };
};
export type PatchApiV2TestScenarioFoldersByFolderIdApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    projectId: string;
    parentId: string | null;
    name: string;
    description: string | null;
    position: number;
    createdAt: string;
    updatedAt: string;
  };
export type PatchApiV2TestScenarioFoldersByFolderIdApiArg = {
  folderId: string;
  projectId: string;
  body: {
    name?: string;
    /** Optional folder description. Omission leaves it unchanged; null or blank clears it. */
    description?: string | null;
    parentId?: string | null;
    position?: number;
  };
};
export type DeleteApiV2TestScenarioFoldersByFolderIdApiResponse =
  /** status 200 Organization operation succeeded */ {
    deleted: true;
    restoreData: {
      folders: {
        id: string;
        projectId: string;
        name: string;
        description: string | null;
        parentId: string | null;
        position: number;
      }[];
      scenarios: {
        scenarioId: string;
        folderId: string;
        expectedRevision: number;
      }[];
    };
  };
export type DeleteApiV2TestScenarioFoldersByFolderIdApiArg = {
  folderId: string;
  projectId: string;
};
export type PostApiV2TestScenarioFoldersRestorationApiResponse =
  /** status 200 Organization operation succeeded */ {
    restored: true;
  };
export type PostApiV2TestScenarioFoldersRestorationApiArg = {
  body: {
    projectId: string;
    restoreData: {
      folders: {
        id: string;
        projectId: string;
        name: string;
        description: string | null;
        parentId: string | null;
        position: number;
      }[];
      scenarios: {
        scenarioId: string;
        folderId: string;
        expectedRevision: number;
      }[];
    };
  };
};
export type PostApiV2TestScenariosFolderRestorationApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    folderId: string | null;
    revision: number;
  }[];
export type PostApiV2TestScenariosFolderRestorationApiArg = {
  body: {
    projectId: string;
    restoreData: {
      scenarioId: string;
      folderId: string | null;
      expectedFolderId: string | null;
      expectedRevision: number;
    }[];
  };
};
export type GetApiV2TestSuitesApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    projectId: string;
    name: string;
    description: string | null;
    purpose: string | null;
    release: string | null;
    membershipRevision: number;
    createdAt: string;
    updatedAt: string;
    members?: {
      suiteId: string;
      testScenarioId: string;
      position: number;
      createdAt: string;
    }[];
  }[];
export type GetApiV2TestSuitesApiArg = {
  projectId: string;
};
export type PostApiV2TestSuitesApiResponse =
  /** status 201 Organization operation succeeded */ {
    id: string;
    projectId: string;
    name: string;
    description: string | null;
    purpose: string | null;
    release: string | null;
    membershipRevision: number;
    createdAt: string;
    updatedAt: string;
    members?: {
      suiteId: string;
      testScenarioId: string;
      position: number;
      createdAt: string;
    }[];
  };
export type PostApiV2TestSuitesApiArg = {
  body: {
    projectId: string;
    /** Nonblank suite name. Names may repeat within the project; suite UUIDs identify suites. */
    name: string;
    description?: string | null;
    purpose?: string | null;
    release?: string | null;
  };
};
export type GetApiV2TestSuitesOptionsApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    name: string;
  }[];
export type GetApiV2TestSuitesOptionsApiArg = {
  projectId: string;
};
export type GetApiV2TestSuitesBySuiteIdApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    projectId: string;
    name: string;
    description: string | null;
    purpose: string | null;
    release: string | null;
    membershipRevision: number;
    createdAt: string;
    updatedAt: string;
    members?: {
      suiteId: string;
      testScenarioId: string;
      position: number;
      createdAt: string;
    }[];
  };
export type GetApiV2TestSuitesBySuiteIdApiArg = {
  suiteId: string;
  projectId: string;
};
export type PatchApiV2TestSuitesBySuiteIdApiResponse =
  /** status 200 Organization operation succeeded */ {
    id: string;
    projectId: string;
    name: string;
    description: string | null;
    purpose: string | null;
    release: string | null;
    membershipRevision: number;
    createdAt: string;
    updatedAt: string;
    members?: {
      suiteId: string;
      testScenarioId: string;
      position: number;
      createdAt: string;
    }[];
  };
export type PatchApiV2TestSuitesBySuiteIdApiArg = {
  suiteId: string;
  projectId: string;
  body: {
    name?: string;
    description?: string | null;
    purpose?: string | null;
    release?: string | null;
  };
};
export type DeleteApiV2TestSuitesBySuiteIdApiResponse =
  /** status 200 Organization operation succeeded */ {
    deleted: true;
  };
export type DeleteApiV2TestSuitesBySuiteIdApiArg = {
  suiteId: string;
  projectId: string;
};
export type PostApiV2TestSuitesBySuiteIdMembersApiResponse =
  /** status 200 Organization operation succeeded */ {
    suiteId: string;
    testScenarioId: string;
    position: number;
    createdAt: string;
  }[];
export type PostApiV2TestSuitesBySuiteIdMembersApiArg = {
  suiteId: string;
  body: {
    projectId: string;
    scenarioIds: string[];
  };
};
export type DeleteApiV2TestSuitesBySuiteIdMembersApiResponse =
  /** status 200 Organization operation succeeded */ {
    suiteId: string;
    testScenarioId: string;
    position: number;
    createdAt: string;
  }[];
export type DeleteApiV2TestSuitesBySuiteIdMembersApiArg = {
  suiteId: string;
  body: {
    projectId: string;
    scenarioIds: string[];
  };
};
export type PostApiV2TestSuitesBySuiteIdMembershipChangesApiResponse =
  /** status 200 Organization operation succeeded */ {
    scenarioIds: string[];
    membershipRevision: number;
    restoreData: {
      suiteId: string;
      addedScenarioIds: string[];
      removedMembers: {
        scenarioId: string;
        position: number;
      }[];
    };
  };
export type PostApiV2TestSuitesBySuiteIdMembershipChangesApiArg = {
  suiteId: string;
  body: {
    projectId: string;
    expectedMembershipRevision: number;
    expectedScenarioIds: string[];
    addScenarioIds: string[];
    removeScenarioIds: string[];
  };
};
export type PostApiV2TestSuitesBySuiteIdMembershipRestorationApiResponse =
  /** status 200 Organization operation succeeded */ {
    scenarioIds: string[];
    membershipRevision: number;
  };
export type PostApiV2TestSuitesBySuiteIdMembershipRestorationApiArg = {
  suiteId: string;
  body: {
    projectId: string;
    expectedMembershipRevision: number;
    expectedScenarioIds: string[];
    restoreData: {
      suiteId: string;
      addedScenarioIds: string[];
      removedMembers: {
        scenarioId: string;
        position: number;
      }[];
    };
  };
};
export type PostApiV2TestSuitesMovesApiResponse =
  /** status 200 Organization operation succeeded */ {
    sourceScenarioIds: string[];
    destinationScenarioIds: string[];
    sourceMembershipRevision: number;
    destinationMembershipRevision: number;
    restoreData: {
      sourceSuiteId: string;
      destinationSuiteId: string;
      sourceMembers: {
        scenarioId: string;
        position: number;
      }[];
      destinationAddedScenarioIds: string[];
    };
    alreadyInDestination: string[];
  };
export type PostApiV2TestSuitesMovesApiArg = {
  body: {
    projectId: string;
    sourceSuiteId: string;
    destinationSuiteId: string;
    expectedSourceMembershipRevision: number;
    expectedDestinationMembershipRevision: number;
    scenarioIds: string[];
    expectedSourceScenarioIds: string[];
    expectedDestinationScenarioIds: string[];
  };
};
export type PostApiV2TestSuitesMoveRestorationApiResponse =
  /** status 200 Organization operation succeeded */ {
    sourceScenarioIds: string[];
    destinationScenarioIds: string[];
    sourceMembershipRevision: number;
    destinationMembershipRevision: number;
  };
export type PostApiV2TestSuitesMoveRestorationApiArg = {
  body: {
    projectId: string;
    expectedSourceMembershipRevision: number;
    expectedDestinationMembershipRevision: number;
    expectedSourceScenarioIds: string[];
    expectedDestinationScenarioIds: string[];
    restoreData: {
      sourceSuiteId: string;
      destinationSuiteId: string;
      sourceMembers: {
        scenarioId: string;
        position: number;
      }[];
      destinationAddedScenarioIds: string[];
    };
  };
};
export type PutApiV2TestSuitesBySuiteIdMembersOrderApiResponse =
  /** status 200 Organization operation succeeded */ {
    scenarioIds: string[];
  };
export type PutApiV2TestSuitesBySuiteIdMembersOrderApiArg = {
  suiteId: string;
  body: {
    projectId: string;
    expectedMembershipRevision?: number;
    expectedScenarioIds?: string[];
    scenarioIds: string[];
  };
};
export type PatchApiV2TestScenariosBulkFolderApiResponse =
  /** status 200 Organization operation succeeded */ {
    moved: number;
    restoreData: {
      scenarioId: string;
      folderId: string | null;
      expectedFolderId: string | null;
      expectedRevision: number;
    }[];
  };
export type PatchApiV2TestScenariosBulkFolderApiArg = {
  body: {
    projectId: string;
    scenarioIds: string[];
    folderId: string | null;
  };
};
export type PostApiV2ManualTestRunsApiResponse =
  /** status 201 Created run with ordered scenario snapshots */ ManualTestRunRead;
export type PostApiV2ManualTestRunsApiArg = {
  projectId: string;
  manualTestRunCreateRequest: ManualTestRunCreateRequest;
};
export type GetApiV2ManualTestRunsApiResponse =
  /** status 200 Paged project run history */ ManualTestRunPage;
export type GetApiV2ManualTestRunsApiArg = {
  projectId: string;
  page?: number;
  limit?: number;
  search?: string;
  show?: "in_progress" | "completed" | "all";
  period?:
    | "recent"
    | "today"
    | "yesterday"
    | "last_7_days"
    | "last_30_days"
    | "this_month"
    | "last_month"
    | "any_time"
    | "custom";
  timeZone?: string;
  dateFrom?: string;
  dateTo?: string;
};
export type GetApiV2ManualTestRunsByRunIdApiResponse =
  /** status 200 Run detail */ ManualTestRunRead;
export type GetApiV2ManualTestRunsByRunIdApiArg = {
  runId: string;
  projectId: string;
};
export type DeleteApiV2ManualTestRunsByRunIdApiResponse = unknown;
export type DeleteApiV2ManualTestRunsByRunIdApiArg = {
  runId: string;
  projectId: string;
};
export type PutApiV2ManualTestRunsByRunIdDetailsApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PutApiV2ManualTestRunsByRunIdDetailsApiArg = {
  runId: string;
  projectId: string;
  manualTestRunDetailsRequest: ManualTestRunDetailsRequest;
};
export type PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidenceApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidenceApiArg =
  {
    runId: string;
    scenarioId: string;
    projectId: string;
    manualTestRunScenarioEvidenceRequest: ManualTestRunScenarioEvidenceRequest;
  };
export type PutApiV2ManualTestRunsByRunIdScenariosOrderApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PutApiV2ManualTestRunsByRunIdScenariosOrderApiArg = {
  runId: string;
  projectId: string;
  manualTestRunScenarioOrderRequest: ManualTestRunScenarioOrderRequest;
};
export type PostApiV2ManualTestRunsByRunIdScenariosBulkApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PostApiV2ManualTestRunsByRunIdScenariosBulkApiArg = {
  runId: string;
  projectId: string;
  manualTestRunScenarioBulkRequest: ManualTestRunScenarioBulkRequest;
};
export type PutApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResultApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PutApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResultApiArg = {
  runId: string;
  scenarioId: string;
  projectId: string;
  manualTestRunScenarioResultRequest: ManualTestRunScenarioResultRequest;
};
export type PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssigneeApiResponse =
  /** status 200 Authoritative updated run detail */ ManualTestRunRead;
export type PatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssigneeApiArg =
  {
    runId: string;
    scenarioId: string;
    projectId: string;
    manualTestRunScenarioAssigneeRequest: ManualTestRunScenarioAssigneeRequest;
  };
export type PostApiV2ManualTestRunsByRunIdCompleteApiResponse =
  /** status 200 Completed run detail */ ManualTestRunRead;
export type PostApiV2ManualTestRunsByRunIdCompleteApiArg = {
  runId: string;
  projectId: string;
  body: {
    requireAllMarked?: boolean;
  };
};
export type PostApiV2ManualTestRunsByRunIdReopenApiResponse =
  /** status 200 Reopened run detail */ ManualTestRunRead;
export type PostApiV2ManualTestRunsByRunIdReopenApiArg = {
  runId: string;
  projectId: string;
  body: {};
};
export type GetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiResponse =
  /** status 200 Owned profiles in the project */ ManualRunEnvironmentProfile[];
export type GetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiArg = {
  projectId: string;
};
export type PostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiResponse =
  /** status 201 Created profile */ ManualRunEnvironmentProfile;
export type PostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesApiArg = {
  projectId: string;
  manualRunEnvironmentProfileCreateRequest: ManualRunEnvironmentProfileCreateRequest;
};
export type PatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiResponse =
  /** status 200 Updated profile */ ManualRunEnvironmentProfile;
export type PatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiArg =
  {
    projectId: string;
    profileId: string;
    manualRunEnvironmentProfileUpdateRequest: ManualRunEnvironmentProfileUpdateRequest;
  };
export type DeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiResponse =
  unknown;
export type DeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdApiArg =
  {
    projectId: string;
    profileId: string;
  };
export type StatusResponse = {
  status: string;
  version: string;
};
export type ErrorResponse = {
  error: string;
};
export type ResultCategory =
  | "bug"
  | "infra"
  | "performance"
  | "script"
  | "other";
export type IssueCore = {
  id: string;
  name: string;
  category: ResultCategory;
  description?: string | null;
  portal?: string | null;
  service?: string | null;
  ticket?: string | null;
  projectId?: string;
  createdById?: string | null;
  updatedById?: string | null;
  createdBy?: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } | null;
  updatedBy?: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};
export type IssueCategorySummary = {
  displayCategory: ResultCategory;
  isMixed: boolean;
  distribution: {
    bug: number;
    infra: number;
    performance: number;
    script: number;
    other: number;
  };
  uncategorizedCount: number;
};
export type IssueRead = IssueCore & {
  categorySummary: IssueCategorySummary;
};
export type PaginatedIssueList = {
  issues: IssueRead[];
  total: number;
  page: number;
  totalPages: number;
};
export type CreateIssueRequest = {
  name: string;
  category: ResultCategory;
  description?: string;
  portal?: string;
  service?: string;
  ticket?: string;
  /** The UUID of the project this issue belongs to */
  projectId: string;
};
export type IssueStatistics = {
  occurrenceCount: number;
  firstOccurrence: string | null;
  lastOccurrence: string | null;
  impactedTestsCount: number;
  timeDistribution: {
    date: string;
    count: number;
  }[];
};
export type IssueWithStatistics = IssueRead & {
  statistics: IssueStatistics;
};
export type PaginatedIssueStatisticsList = {
  issues: IssueWithStatistics[];
  total: number;
  page: number;
  totalPages: number;
};
export type UpdateIssueRequest = {
  name?: string;
  category?: ResultCategory;
  description?: string;
  portal?: string;
  service?: string;
  ticket?: string;
};
export type ResultSpec = {
  id: string;
  key: string;
  file: string;
  title: string;
  tags: string[];
};
export type ResultExecution = {
  id: string;
  environment: string;
  type: string;
  name: string;
  version: string;
  startedAt: string;
  createdAt: string;
};
export type ResultNestedError = {
  id: string;
  type: string;
  message: string;
  callLog: string[];
  callStack: string[];
  testAssertion?: string | null;
  expectedPattern?: string | null;
  receivedString?: string | null;
  location: string;
  resultId?: string | null;
  createdAt: string;
  updatedAt: string;
};
export type Result = {
  id: string;
  status: string;
  reportPortalLink?: string | null;
  retry: number;
  duration: number;
  startTime: string;
  /** Test analysis status */
  analysisStatus?: ("passed" | "failed") | ("passed" | "failed");
  /** Failure category from AI analysis */
  analysisCategory?:
    | ("bug" | "infra" | "performance" | "script" | "other")
    | ("bug" | "infra" | "performance" | "script" | "other");
  /** Confidence level of analysis (1-5 scale) */
  analysisConfidence?: number | null;
  /** Explanation for the categorization decision */
  analysisConclusion?: string | null;
  /** Quality rating of error messages (1-5 scale, only for failed tests) */
  analysisErrorQuality?: number | null;
  /** Explanation for the error quality rating */
  analysisErrorQualityConclusion?: string | null;
  analysisReviewedAt?: string | null;
  analysisReviewedById?: string | null;
  /** Human category correction. When present, this is authoritative over analysisCategory. */
  analysisFeedbackCategory?:
    | ("bug" | "infra" | "performance" | "script" | "other")
    | ("bug" | "infra" | "performance" | "script" | "other");
  analysisFeedbackConfidence?: number | null;
  analysisFeedbackConclusion?: string | null;
  spec: ResultSpec;
  execution: ResultExecution;
  errors: ResultNestedError[];
  createdAt: string;
  updatedAt: string;
};
export type ResultsListResponse = {
  results: Result[];
  /** Unfiltered period results for specs in the current results page */
  rawResults: Result[];
  /** Unique sorted tags matching all active result filters except tag */
  availableTags: string[];
  total: number;
  /** Number of raw results returned for the current results page */
  rawTotal: number;
  page: number;
  totalPages: number;
};
export type RelatedTestScenarioSummary = {
  id: string;
  title: string;
  scenarioKey: string | null;
  details: string | null;
  /** Current generated Test Scenario Markdown returned as JSON text */
  contentMd: string;
};
export type ResultDetail = Result & {
  relatedTestScenarios: RelatedTestScenarioSummary[];
};
export type ResultsStats = {
  byStatus: {
    passed: number;
    failed: number;
    skipped: number;
    timedOut: number;
  };
  byStatusTotal: number;
  entityCounts: {
    specs: number;
    results: number;
    executions: number;
    issues: number;
    errors: number;
    assumptions: number;
  };
  topErrors: {
    title: string;
    count: number;
  }[];
  topIssues: {
    id: string;
    title: string;
    count: number;
    category: "bug" | "infra" | "performance" | "script" | "other";
    categorySummary: IssueCategorySummary;
  }[];
};
export type UpdateResultAnalysisRequest = {
  /** Test analysis status */
  analysisStatus?: "passed" | "failed";
  /** Failure category from AI analysis */
  analysisCategory?: "bug" | "infra" | "performance" | "script" | "other";
  /** Confidence level of analysis (1-5 scale) */
  analysisConfidence?: number;
  /** Explanation for the categorization decision */
  analysisConclusion?: string;
};
export type UpdateResultAnalysisFeedbackRequest = {
  /** Human category correction. This becomes the effective category instead of the AI analysisCategory while preserving the AI value. */
  analysisFeedbackCategory?:
    | "bug"
    | "infra"
    | "performance"
    | "script"
    | "other";
  /** Manual reviewer confidence (1-5 scale) */
  analysisFeedbackConfidence?: number;
  /** Manual reviewer conclusion */
  analysisFeedbackConclusion?: string;
};
export type Spec = {
  id: string;
  key: string;
  title: string;
  file: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};
export type Assumption = {
  id: string;
  issueId: string;
  resultErrorId: string;
  madeBy?: string;
  isConfirmed?: boolean;
  description?: string;
  hypothesis?: string;
  evidence?: string;
  createdAt: string;
  updatedAt: string;
};
export type CreateAssumptionRequest = {
  issueId: string;
  resultErrorId: string;
  madeBy?: string;
  isConfirmed?: boolean;
  description?: string;
  hypothesis?: string;
  evidence?: string;
  score?: number;
};
export type UpdateAssumptionRequest = {
  madeBy?: string;
  isConfirmed?: boolean;
  description?: string;
  hypothesis?: string;
  evidence?: string;
};
export type ResultErrorIssueWorkflowResponse = {
  issue: IssueCore;
  assumption: Assumption;
  result: {
    id: string;
    analysisFeedbackCategory: ResultCategory;
  };
};
export type ResultErrorIssueCreateRequest = {
  projectId: string;
  name: string;
  category: ResultCategory;
  description?: string;
  portal?: string;
  service?: string;
  ticket?: string;
};
export type ResultErrorIssueUpdateRequest = {
  projectId: string;
  category: ResultCategory;
  name?: string;
  description?: string;
  portal?: string;
  service?: string;
  ticket?: string;
};
export type ResultErrorModalIssue = {
  id: string;
  name: string;
  category: ResultCategory;
  description: string | null;
  portal: string | null;
  service: string | null;
  ticket: string | null;
};
export type ResultErrorModalAssignment = {
  id: string;
  isConfirmed: boolean;
  score: number;
  madeBy: string;
  issue: ResultErrorModalIssue;
};
export type ResultErrorModalContext = {
  error: {
    id: string;
    type: string;
    message: string;
    callLog: string[];
    callStack: string[];
    logs: string[];
    sourceSnippet: {
      path: string;
      text: string;
      startLine: number;
      failingLine: number;
    } | null;
    generatedTestCase: string | null;
    location: string;
  };
  result: {
    id: string;
    attempt: number;
    status: string;
    duration: number;
    startTime: string;
    reportPortalLink: string | null;
    category: "bug" | "infra" | "performance" | "script" | "other";
    testTitle: string;
    specPath: string;
    specKey: string;
    executionName: string;
    environment: string;
  };
  assignments: {
    confirmed: {
      id: string;
      isConfirmed: boolean;
      score: number;
      madeBy: string;
      issue: ResultErrorModalIssue;
    } | null;
    suggestions: ResultErrorModalAssignment[];
  };
};
export type SuccessResponse = {
  message: string;
};
export type AssignIssueRequest = {
  issueId: string;
};
export type BulkReviewRequest = {
  errorIds: string[];
};
export type AnalyzeResultErrorsResponse = {
  analyzedResults: number;
  updatedResultIds: string[];
  skippedErrorIds: string[];
  totalErrors: number;
};
export type AnalyzeResultErrorsRequest = {
  projectId: string;
  errorIds: string[];
};
export type ResultError = {
  id: string;
  resultId?: string | null;
  type: string;
  message: string;
  callLog: string[];
  callStack: string[];
  testAssertion?: string | null;
  expectedPattern?: string | null;
  receivedString?: string | null;
  location: string;
  createdAt: string;
  updatedAt: string;
};
export type Execution = {
  id: string;
  runId: string;
  env?: string;
  version?: string;
  provider: string;
  startTime: string;
  endTime?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};
export type JsonReportResponse = {
  success: boolean;
  executionId: string;
  specsProcessed: number;
};
export type JsonReportResponseWithAnalysis = {
  success: boolean;
  executionId: string;
  specsProcessed: number;
  /** Optional AI analysis results for test failures */
  analysis?: any[];
};
export type ActiveUserDirectoryEntry = {
  id: string;
  name: string;
  email: string;
};
export type UserStatus = "pending" | "active" | "suspended";
export type UserRole = "admin" | "member";
export type User = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  mcpToken?: string | null;
  mcpTokenExpiresAt?: string | null;
  reportPortalUrl?: string | null;
  reportPortalEnabled: boolean;
  monitoringPortalUrl?: string | null;
  monitoringPortalEnabled: boolean;
  analyzeEnabled: boolean;
};
export type UserUpdateRequest = {
  name?: string;
  email?: string;
  password?: string;
};
export type UserIntegrationsUpdateRequest = {
  reportPortalUrl?: string | null;
  reportPortalEnabled?: boolean;
  monitoringPortalUrl?: string | null;
  monitoringPortalEnabled?: boolean;
  analyzeEnabled?: boolean;
};
export type McpTokenResponse = {
  mcpToken: string;
  expiresAt: string;
  message: string;
};
export type AdminManagedUser = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  reportPortalUrl?: string | null;
  reportPortalEnabled: boolean;
  monitoringPortalUrl?: string | null;
  monitoringPortalEnabled: boolean;
  analyzeEnabled: boolean;
};
export type AdminUserRoleUpdateRequest = {
  role: UserRole;
};
export type AuthProvider = "local" | "cognito";
export type AuthConfig = {
  provider: AuthProvider;
  capabilities: {
    passwordLogin: boolean;
    passwordSignup: boolean;
    requiresRedirectLogin: boolean;
    supportsNewPasswordChallenge: boolean;
    signupRequiresApproval: boolean;
  };
};
export type PendingApprovalSignupResponse = {
  user: User;
  message: string;
};
export type UserSignupRequest = {
  name: string;
  email: string;
  password: string;
};
export type UserLoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
  cognitoSession?: any;
};
export type AuthChallengeResponse = {
  status: "NEW_PASSWORD_REQUIRED";
  message: string;
};
export type UserLoginRequest = {
  email: string;
  password: string;
  newPassword?: string;
};
export type RefreshTokenRequest = {
  refreshToken: string;
};
export type ErrorFormatterResponse = {
  name: string;
  description: string;
};
export type ErrorFormatterRequest = {
  name: string;
  description: string;
  /** Optional canonical prompt context category. Values must be lowercase. */
  contextCategory?: "bug" | "infra" | "performance" | "script" | "other";
  /** Deprecated legacy prompt context alias. Case-insensitive; use contextCategory instead. */
  category?: string;
};
export type ErrorSuggestionResponse = {
  category: "bug" | "infra" | "performance" | "script" | "other";
  name: string;
  description: string;
};
export type ErrorSuggestionRequest = {
  resultId: string;
  projectId: string;
};
export type PromptParameter = {
  type: string;
  required: boolean;
  description: string;
  example?: string;
  enum?: string[];
};
export type PromptConfig = {
  name: string;
  title: string;
  description: string;
  category:
    | "development"
    | "reporting"
    | "analysis"
    | "performance"
    | "documentation";
  parameters: {
    [key: string]: PromptParameter;
  };
};
export type PromptsListResponse = {
  prompts: PromptConfig[];
};
export type GeneratePromptResponse = {
  name: string;
  parameters: {
    [key: string]: any;
  };
  generated_prompt: string;
};
export type PromptValidationError = {
  error: string;
  fields?: {
    field: string;
    message: string;
  }[];
};
export type GeneratePromptRequest = {
  project_id?: string;
  task?: string;
  execution_mode?: "human_guided" | "client_executed";
  [key: string]: any;
};
export type SkillMetadata = {
  id: string;
  name: string;
  title: string;
  description: string;
  category: string;
  source: "system" | "custom";
  readOnly: boolean;
  version?: string;
  license?: string;
  compatibility?: string;
  /** URL for the complete portable ZIP skill package. This is the only supported installable download. */
  downloadUrl: string;
};
export type SkillPackageUpload = {
  /** Zip archive containing SKILL.md and optional package resources. */
  package: Blob;
  /** Display title used in the shared skills catalog. */
  title: string;
  /** Catalog category for the custom skill. */
  category: string;
};
export type SkillsListResponse = {
  skills: SkillMetadata[];
};
export type SkillDetailResponse = {
  metadata: SkillMetadata;
  /** Markdown preview/source content. It is not a complete installable artifact; use metadata.downloadUrl for the ZIP package. */
  content: string;
};
export type SkillArchiveDownload = Blob;
export type ProjectCategoryWeights = {
  bug: number;
  infra: number;
  performance: number;
  script: number;
  other: number;
};
export type Project = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  ownerId: string;
  categoryWeights: ProjectCategoryWeights;
  scenarioKeyPrefix: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    executions: number;
    specs: number;
    issues: number;
  };
};
export type CreateProjectRequest = {
  name: string;
  description?: string;
  scenarioKeyPrefix?: string;
  categoryWeights?: ProjectCategoryWeights;
};
export type ProjectExecutionTypes = string[];
export type UpdateProjectRequest = {
  name?: string;
  description?: string;
  isActive?: boolean;
  scenarioKeyPrefix?: string;
  categoryWeights?: ProjectCategoryWeights;
};
export type DashboardIssueMetrics = {
  bug: number;
  environment: number;
  script: number;
  performance: number;
  other: number;
};
export type DailyExecutionMetrics = {
  /** Total number of tests */
  total: number;
  /** Number of passed tests */
  passed: number;
  /** Number of failed tests */
  failed: number;
  /** Number of skipped tests */
  skipped: number;
  /** Number of timed-out tests */
  timedOut: number;
  /** Total duration in milliseconds */
  duration: number;
  issues: DashboardIssueMetrics;
};
export type ExecutionSummary = {
  id: string;
  /** Name of the execution */
  name: string;
  /** Overall execution status */
  status: "passed" | "failed" | "skipped" | "running";
  /** ISO 8601 timestamp when execution started */
  startedAt: string;
  /** Total duration in milliseconds */
  duration: number;
  /** Execution type (e.g., Nightly, Release, OnDemand) */
  type: string;
  /** Environment where execution ran */
  environment: string;
  /** Test metrics for the execution */
  metrics?: {
    /** Total number of tests */
    total: number;
    /** Number of passed tests */
    passed: number;
    /** Number of failed tests */
    failed: number;
  };
};
export type DashboardResponse = {
  summary: {
    /** Total number of test runs in the period */
    totalRuns: number;
    /** Total number of failed test results in the period */
    failures: number;
    /** Pass rate percentage (0-100) */
    passRate: number;
    /** Pass rate trend indicator (percentage change) */
    passRateTrend?: number;
  };
  history: {
    /** Date in YYYY-MM-DD format */
    date: string;
    metrics: DailyExecutionMetrics;
  }[];
  recentExecutions: ExecutionSummary[];
};
export type CtrfReportResponse = {
  success: boolean;
  /** Execution ID for the processed report */
  executionId: string;
  /** Number of test specs processed */
  specsProcessed: number;
  /** Optional AI analysis results for test failures */
  analysis?: any[];
};
export type GenerateApiKeyResponse = {
  success: boolean;
  message: string;
  data: {
    id: string;
    projectId: string;
    /** Plain text API key - only shown once at generation */
    apiKey: string;
    createdAt: string;
  };
};
export type DetailedErrorResponse = {
  error: string;
  details?: string;
};
export type UploadApiKey = {
  id: string;
  projectId: string;
  projectName: string;
  /** Hashed API key value */
  apiKey: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
export type ListApiKeysResponse = {
  success: boolean;
  data: UploadApiKey[];
};
export type RevokeApiKeyResponse = {
  success: boolean;
  message: string;
};
export type PdfExportInvalidParamsResponse = {
  error: "INVALID_PARAMS";
  details: any[];
};
export type PdfExportPeriodTooLargeResponse = {
  error: "PERIOD_TOO_LARGE";
  message: "Export period cannot exceed 365 days";
};
export type PdfExportNotFoundResponse = {
  error: "NOT_FOUND";
};
export type PdfExportServerErrorResponse = {
  /** Internal export failure code: DATA_FETCH_FAILED | CHART_RENDER_FAILED | PDF_BUILD_FAILED */
  error: "DATA_FETCH_FAILED" | "CHART_RENDER_FAILED" | "PDF_BUILD_FAILED";
};
export type PdfExportTimeoutResponse = {
  /** PDF export exceeded server timeout window */
  error: "EXPORT_TIMEOUT";
};
export type PdfExportRequest = {
  /** Project UUID or project name */
  project: string;
  /** Execution type filter, use 'all' to include all types */
  executionType: string;
  /** Accepts YYYY-MM-DD or ISO datetime; backend normalizes to YYYY-MM-DD */
  periodStart: string;
  /** Accepts YYYY-MM-DD or ISO datetime; backend normalizes to YYYY-MM-DD */
  periodEnd: string;
  /** Time-bucket aggregation level: daily = by day, weekly = ISO week, monthly = year-month */
  granularity: "daily" | "weekly" | "monthly";
  /** When true, the export includes an AI-generated insights section in the PDF. Defaults to false when omitted. */
  includeAiInsights?: boolean;
};
export type ScenarioTagSummary = {
  id: string;
  name: string;
  description: string;
};
export type ManagedScenarioTag = ScenarioTagSummary & {
  usageCount: number;
};
export type TestScenarioSpecLinkResponse = {
  scenarioId: string;
  specId: string;
};
export type TestScenarioSpecLinkBody = {
  specId: string;
};
export type TestScenarioLinkedSpec = {
  id: string;
  projectId: string;
  key: string;
  file: string;
  title: string;
  tags: string[];
  annotations: any[];
  createdAt: string;
  updatedAt: string;
};
export type TestScenarioSpecLinkListResponse = {
  scenarioId: string;
  projectId: string;
  specs: TestScenarioLinkedSpec[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
export type TestScenario = {
  id: string;
  projectId: string;
  folderId: string | null;
  createdById: string;
  revision: number;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  updatedBy: {
    id: string;
    name: string;
    email: string;
  } | null;
  tags: ScenarioTagSummary[];
  suites: {
    id: string;
    name: string;
  }[];
  title: string;
  scenarioKey: string;
  details: string | null;
  preconditions: string | null;
  testData: string | null;
  priority: "low" | "medium" | "high";
  isAutomated: boolean;
  relatedIssueUrl: string | null;
  steps: {
    id: string;
    position: number;
    action: string;
    expectedResult: string | null;
  }[];
  contentMd: string;
  contentMdHash: string;
  contentMdFormatVersion: number;
  createdAt: string;
  updatedAt: string;
};
export type UpdateTestScenarioRequest = {
  folderId?: string | null;
  title?: string;
  details?: string | null;
  preconditions?: string | null;
  testData?: string | null;
  isAutomated?: boolean;
  priority?: "low" | "medium" | "high";
  relatedIssueUrl?: string | null;
  expectedRevision?: number;
  steps?: {
    id?: string;
    action: string;
    expectedResult?: string | null;
  }[];
  suiteIds?: string[];
  newSuites?: {
    name: string;
  }[];
};
export type AppendTestScenarioStepRequest = {
  action: string;
  expectedResult?: string;
};
export type UpdateTestScenarioStepRequest = {
  action?: string;
  expectedResult?: string | null;
};
export type ReorderTestScenarioStepsRequest = {
  stepIds: string[];
};
export type TestScenarioResultsResponse = {
  scenarioId: string;
  projectId: string;
  linkedSpecCount: number;
  results: Result[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
export type TestScenarioObservedIssue = {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  category: string;
  description: string | null;
  portal: string | null;
  service: string | null;
  ticket: string | null;
  createdBy: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } | null;
  updatedBy: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } | null;
};
export type TestScenarioIssuesResponse = {
  scenarioId: string;
  projectId: string;
  linkedSpecCount: number;
  issues: TestScenarioObservedIssue[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
export type CreateTestScenarioStep = {
  action: string;
  expectedResult?: string;
};
export type CreateTestScenarioRequest = {
  projectId: string;
  folderId?: string | null;
  title: string;
  details?: string;
  preconditions?: string;
  testData?: string;
  priority?: "low" | "medium" | "high";
  isAutomated?: boolean;
  relatedIssueUrl?: string | null;
  steps?: CreateTestScenarioStep[];
  tagIds?: string[];
  suiteIds?: string[];
  newSuites?: {
    name: string;
  }[];
};
export type TestScenarioCreatorSummary = {
  id: string;
  name: string;
  email: string;
};
export type TestScenarioSummary = {
  id: string;
  projectId: string;
  createdById: string;
  title: string;
  scenarioKey: string;
  details: string | null;
  priority: ("low" | "medium" | "high") | null;
  createdBy: TestScenarioCreatorSummary;
  createdAt: string;
  updatedAt: string;
  folderId: string | null;
  folderName: string | null;
  tags: ScenarioTagSummary[];
  matchedSuiteId?: string | null;
};
export type TestScenarioListResponse = {
  tagCounts: {
    [key: string]: number;
  };
  scenarios: TestScenarioSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
export type TestScenarioAuthorOption = {
  id: string;
  name: string;
  email: string;
  scenarioCount: number;
};
export type TestScenarioAuthorsResponse = {
  authors: TestScenarioAuthorOption[];
};
export type AutomationCoverage = {
  total: number;
  automated: number;
  manual: number;
};
export type TestScenarioPriorityCountsResponse = {
  low: number;
  medium: number;
  high: number;
  unprioritized: number;
};
export type TestScenarioSelectionResponse = {
  scenarioIds: string[];
  total: number;
};
export type ManualTestRunUser = {
  id: string;
  name: string;
  email: string;
} | null;
export type ManualTestRunStatus = "in_progress" | "completed";
export type ManualTestRunEnvironmentProperty = {
  name: string;
  value: string;
};
export type ManualTestRun = {
  executedBy: ManualTestRunUser;
  status: ManualTestRunStatus;
  completedBy: ManualTestRunUser;
  environmentProperties: ManualTestRunEnvironmentProperty[];
  browser: string | null;
  operatingSystem: string | null;
  device: string | null;
  apiEnvironment: string | null;
  build: string | null;
  deployment: string | null;
};
export type ManualTestRunScenarioResult =
  | "untested"
  | "passed"
  | "failed"
  | "blocked"
  | "skipped";
export type ManualTestRunScenario = {
  tags: ScenarioTagSummary[];
  position: number;
  result: ManualTestRunScenarioResult;
  executionComment: string | null;
  defectReference: string | null;
  assigneeId: string | null;
  assignee: ManualTestRunUser;
  resultBy: ManualTestRunUser;
};
export type ManualTestRunRequirementContext = {
  type: "requirement" | "ticket";
  reference: string;
  title: string;
  url: string | null;
};
export type ManualTestRunScenarioStep = {
  comment: string | null;
  failedFlag: boolean;
  failedComment: string | null;
  blockedFlag: boolean;
  blockedComment: string | null;
};
export type ManualTestRunScenarioStepRead = {
  id: string;
  position: number;
  action: string;
  expectedResult: string | null;
  comment: string | null;
  failedFlag: boolean;
  failedComment: string | null;
  blockedFlag: boolean;
  blockedComment: string | null;
};
export type ManualTestRunScenarioRead = {
  id: string;
  tags: ScenarioTagSummary[];
  sourceScenarioId: string;
  sourceScenarioKey: string;
  title: string;
  position: number;
  details: string | null;
  preconditions: string | null;
  testData: string | null;
  folderPath: string | null;
  priority: "low" | "medium" | "high";
  requirementContext: ManualTestRunRequirementContext[];
  result: ManualTestRunScenarioResult;
  executionComment: string | null;
  defectReference: string | null;
  assigneeId: string | null;
  assignee: ManualTestRunUser;
  resultById: string | null;
  resultBy: ManualTestRunUser;
  resultAt: string | null;
  resultHistory: {
    id: number;
    result: ManualTestRunScenarioResult;
    resultById: string | null;
    resultBy: ManualTestRunUser;
    resultAt: string;
  }[];
  steps: ManualTestRunScenarioStepRead[];
};
export type ManualTestRunRead = {
  id: string;
  projectId: string;
  executedById: string | null;
  executedBy: ManualTestRunUser;
  status: ManualTestRunStatus;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
  completedById: string | null;
  completedBy: ManualTestRunUser;
  skippedAtCompletion: number;
  title: string;
  hasBeenReopened: boolean;
  environmentProperties: ManualTestRunEnvironmentProperty[];
  browser: string | null;
  operatingSystem: string | null;
  device: string | null;
  apiEnvironment: string | null;
  build: string | null;
  deployment: string | null;
  scenarios: ManualTestRunScenarioRead[];
};
export type ManualTestRunCreateRequest =
  | {
      scenarioIds: string[];
      title?: string;
      environmentProperties?: ManualTestRunEnvironmentProperty[];
      browser?: string | null;
      operatingSystem?: string | null;
      device?: string | null;
      apiEnvironment?: string | null;
      build?: string | null;
      deployment?: string | null;
    }
  | {
      suiteId: string;
      title?: string;
      environmentProperties?: ManualTestRunEnvironmentProperty[];
      browser?: string | null;
      operatingSystem?: string | null;
      device?: string | null;
      apiEnvironment?: string | null;
      build?: string | null;
      deployment?: string | null;
    };
export type ManualTestRunSummary = {
  id: string;
  projectId: string;
  executedById: string | null;
  executedBy: ManualTestRunUser;
  status: ManualTestRunStatus;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
  completedDay: string | null;
  title: string;
  hasBeenReopened: boolean;
  environmentProperties: ManualTestRunEnvironmentProperty[];
  browser: string | null;
  operatingSystem: string | null;
  device: string | null;
  apiEnvironment: string | null;
  build: string | null;
  deployment: string | null;
  scenarioCount: number;
  untestedCount: number;
  passedCount: number;
  failedCount: number;
  blockedCount: number;
  skippedCount: number;
};
export type ManualTestRunPage = {
  runs: ManualTestRunSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
export type ManualTestRunDetailsRequest = {
  title: string;
  scenarioIds: string[];
  environmentProperties: ManualTestRunEnvironmentProperty[];
};
export type ManualTestRunScenarioEvidenceRequest = {
  executionComment?: string | null;
  defectReference?: string | null;
  steps?: {
    id: string;
    comment?: string | null;
    failedFlag?: boolean;
    failedComment?: string | null;
    blockedFlag?: boolean;
    blockedComment?: string | null;
  }[];
};
export type ManualTestRunScenarioOrderRequest = {
  scenarioIds: string[];
};
export type ManualTestRunScenarioBulkRequest = {
  scenarioIds: string[];
  result?: ManualTestRunScenarioResult;
  assigneeId?: string | null;
};
export type ManualTestRunScenarioResultRequest = {
  result: ManualTestRunScenarioResult;
};
export type ManualTestRunScenarioAssigneeRequest = {
  assigneeId: string | null;
};
export type ManualRunEnvironmentProfile = {
  id: string;
  projectId: string;
  ownerId: string;
  name: string;
  browser: string | null;
  operatingSystem: string | null;
  device: string | null;
  apiEnvironment: string | null;
  createdAt: string;
  updatedAt: string;
};
export type ManualRunEnvironmentProfileCreateRequest = {
  name: string;
  browser?: string | null;
  operatingSystem?: string | null;
  device?: string | null;
  apiEnvironment?: string | null;
};
export type ManualRunEnvironmentProfileUpdateRequest = {
  name?: string;
  browser?: string | null;
  operatingSystem?: string | null;
  device?: string | null;
  apiEnvironment?: string | null;
};
export const {
  useGetApiV2StatusQuery,
  useLazyGetApiV2StatusQuery,
  useGetApiV2IssuesQuery,
  useLazyGetApiV2IssuesQuery,
  usePostApiV2IssuesMutation,
  useGetApiV2IssuesWithStatsQuery,
  useLazyGetApiV2IssuesWithStatsQuery,
  useGetApiV2IssuesByIssueIdQuery,
  useLazyGetApiV2IssuesByIssueIdQuery,
  usePatchApiV2IssuesByIssueIdMutation,
  useDeleteApiV2IssuesByIssueIdMutation,
  useGetApiV2ResultsQuery,
  useLazyGetApiV2ResultsQuery,
  useGetApiV2ResultsByResultIdQuery,
  useLazyGetApiV2ResultsByResultIdQuery,
  useDeleteApiV2ResultsByResultIdMutation,
  useGetApiV2ResultsStatsQuery,
  useLazyGetApiV2ResultsStatsQuery,
  usePatchApiV2ResultsByResultIdAnalysisMutation,
  usePatchApiV2ResultsByResultIdAnalysisFeedbackMutation,
  useGetApiV2SpecsBySpecIdQuery,
  useLazyGetApiV2SpecsBySpecIdQuery,
  useDeleteApiV2SpecsBySpecIdMutation,
  usePostApiV2AssumptionsMutation,
  usePatchApiV2AssumptionsByAssumptionIdMutation,
  useGetApiV2AssumptionsByAssumptionIdQuery,
  useLazyGetApiV2AssumptionsByAssumptionIdQuery,
  useDeleteApiV2AssumptionsByAssumptionIdMutation,
  usePostApiV2ResultErrorsByResultErrorIdIssueMutation,
  usePatchApiV2ResultErrorsByResultErrorIdIssueMutation,
  useGetApiV2ResultErrorsByResultErrorIdModalContextQuery,
  useLazyGetApiV2ResultErrorsByResultErrorIdModalContextQuery,
  usePatchApiV2ResultErrorsByResultErrorIdAssignIssueMutation,
  usePatchApiV2ResultErrorsByResultErrorIdReviewMutation,
  usePatchApiV2ResultErrorsBulkReviewMutation,
  usePostApiV2ResultErrorsAnalyzeMutation,
  useGetApiV2ResultErrorsByResultErrorIdQuery,
  useLazyGetApiV2ResultErrorsByResultErrorIdQuery,
  useGetApiV2ExecutionsByExecutionIdQuery,
  useLazyGetApiV2ExecutionsByExecutionIdQuery,
  useDeleteApiV2ExecutionsByExecutionIdMutation,
  usePostApiV2UploadJsonReportMutation,
  usePostApiV2UploadJsonReportApiKeyMutation,
  useGetApiV2UsersQuery,
  useLazyGetApiV2UsersQuery,
  useGetApiV2UsersByUserIdQuery,
  useLazyGetApiV2UsersByUserIdQuery,
  usePatchApiV2UsersByUserIdMutation,
  usePatchApiV2UsersByUserIdIntegrationsMutation,
  usePostApiV2UsersByUserIdMcpTokenMutation,
  useDeleteApiV2UsersByUserIdMcpTokenMutation,
  useGetApiV2AdminUsersQuery,
  useLazyGetApiV2AdminUsersQuery,
  usePostApiV2AdminUsersByUserIdApproveMutation,
  usePostApiV2AdminUsersByUserIdSuspendMutation,
  usePostApiV2AdminUsersByUserIdRestoreMutation,
  usePatchApiV2AdminUsersByUserIdRoleMutation,
  useGetApiV2AuthConfigQuery,
  useLazyGetApiV2AuthConfigQuery,
  usePostApiV2AuthSignupMutation,
  usePostApiV2AuthLoginMutation,
  usePostApiV2AuthRefreshTokenMutation,
  usePostApiV2AuthLogoutMutation,
  usePostApiV2ErrorFormatterMutation,
  usePostApiV2ErrorFormatterResultMutation,
  useGetApiV2PromptsQuery,
  useLazyGetApiV2PromptsQuery,
  useGetApiV2PromptsByNameQuery,
  useLazyGetApiV2PromptsByNameQuery,
  usePostApiV2PromptsByNameGenerateMutation,
  usePostApiV2SkillsMutation,
  useGetApiV2SkillsQuery,
  useLazyGetApiV2SkillsQuery,
  usePutApiV2SkillsByIdMutation,
  useDeleteApiV2SkillsByIdMutation,
  useGetApiV2SkillsByIdQuery,
  useLazyGetApiV2SkillsByIdQuery,
  useGetApiV2SkillsByIdArchiveQuery,
  useLazyGetApiV2SkillsByIdArchiveQuery,
  useGetApiV2ProjectsQuery,
  useLazyGetApiV2ProjectsQuery,
  usePostApiV2ProjectsMutation,
  useGetApiV2ProjectsByIdExecutionTypesQuery,
  useLazyGetApiV2ProjectsByIdExecutionTypesQuery,
  useGetApiV2ProjectsByIdQuery,
  useLazyGetApiV2ProjectsByIdQuery,
  usePutApiV2ProjectsByIdMutation,
  useDeleteApiV2ProjectsByIdMutation,
  useGetApiV2ProjectsByProjectIdDashboardQuery,
  useLazyGetApiV2ProjectsByProjectIdDashboardQuery,
  usePostApiV2UploadCtrfReportMutation,
  usePostApiV2UploadCtrfReportApiKeyMutation,
  usePostApiV2UploadGenerateKeyMutation,
  useGetApiV2UploadKeysQuery,
  useLazyGetApiV2UploadKeysQuery,
  useDeleteApiV2UploadKeysByIdMutation,
  useGetApiV2AnalysisExportQuery,
  useLazyGetApiV2AnalysisExportQuery,
  usePostApiV2ReportsPdfExportMutation,
  useGetApiV2ProjectsByProjectIdScenarioTagsQuery,
  useLazyGetApiV2ProjectsByProjectIdScenarioTagsQuery,
  usePostApiV2ProjectsByProjectIdScenarioTagsMutation,
  usePatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsInlineMutation,
  usePutApiV2ProjectsByProjectIdScenarioTagsAssignmentMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsMutation,
  usePostApiV2TestScenariosByScenarioIdSpecLinksMutation,
  useGetApiV2TestScenariosByScenarioIdSpecLinksQuery,
  useLazyGetApiV2TestScenariosByScenarioIdSpecLinksQuery,
  usePatchApiV2TestScenariosByScenarioIdMutation,
  useGetApiV2TestScenariosByScenarioIdQuery,
  useLazyGetApiV2TestScenariosByScenarioIdQuery,
  useDeleteApiV2TestScenariosByScenarioIdMutation,
  usePostApiV2TestScenariosByScenarioIdStepsMutation,
  usePatchApiV2TestScenariosByScenarioIdStepsAndStepIdMutation,
  useDeleteApiV2TestScenariosByScenarioIdStepsAndStepIdMutation,
  usePutApiV2TestScenariosByScenarioIdStepsOrderMutation,
  useDeleteApiV2TestScenariosByScenarioIdSpecLinksAndSpecIdMutation,
  useGetApiV2TestScenariosByScenarioIdResultsQuery,
  useLazyGetApiV2TestScenariosByScenarioIdResultsQuery,
  useGetApiV2TestScenariosByScenarioIdIssuesQuery,
  useLazyGetApiV2TestScenariosByScenarioIdIssuesQuery,
  usePostApiV2TestScenariosMutation,
  useGetApiV2TestScenariosQuery,
  useLazyGetApiV2TestScenariosQuery,
  useGetApiV2TestScenariosAuthorsQuery,
  useLazyGetApiV2TestScenariosAuthorsQuery,
  useGetApiV2TestScenariosAutomationCoverageQuery,
  useLazyGetApiV2TestScenariosAutomationCoverageQuery,
  useGetApiV2TestScenariosPriorityCountsQuery,
  useLazyGetApiV2TestScenariosPriorityCountsQuery,
  useGetApiV2TestScenariosSelectionQuery,
  useLazyGetApiV2TestScenariosSelectionQuery,
  useGetApiV2TestScenarioFoldersQuery,
  useLazyGetApiV2TestScenarioFoldersQuery,
  usePostApiV2TestScenarioFoldersMutation,
  usePatchApiV2TestScenarioFoldersByFolderIdMutation,
  useDeleteApiV2TestScenarioFoldersByFolderIdMutation,
  usePostApiV2TestScenarioFoldersRestorationMutation,
  usePostApiV2TestScenariosFolderRestorationMutation,
  useGetApiV2TestSuitesQuery,
  useLazyGetApiV2TestSuitesQuery,
  usePostApiV2TestSuitesMutation,
  useGetApiV2TestSuitesOptionsQuery,
  useLazyGetApiV2TestSuitesOptionsQuery,
  useGetApiV2TestSuitesBySuiteIdQuery,
  useLazyGetApiV2TestSuitesBySuiteIdQuery,
  usePatchApiV2TestSuitesBySuiteIdMutation,
  useDeleteApiV2TestSuitesBySuiteIdMutation,
  usePostApiV2TestSuitesBySuiteIdMembersMutation,
  useDeleteApiV2TestSuitesBySuiteIdMembersMutation,
  usePostApiV2TestSuitesBySuiteIdMembershipChangesMutation,
  usePostApiV2TestSuitesBySuiteIdMembershipRestorationMutation,
  usePostApiV2TestSuitesMovesMutation,
  usePostApiV2TestSuitesMoveRestorationMutation,
  usePutApiV2TestSuitesBySuiteIdMembersOrderMutation,
  usePatchApiV2TestScenariosBulkFolderMutation,
  usePostApiV2ManualTestRunsMutation,
  useGetApiV2ManualTestRunsQuery,
  useLazyGetApiV2ManualTestRunsQuery,
  useGetApiV2ManualTestRunsByRunIdQuery,
  useLazyGetApiV2ManualTestRunsByRunIdQuery,
  useDeleteApiV2ManualTestRunsByRunIdMutation,
  usePutApiV2ManualTestRunsByRunIdDetailsMutation,
  usePatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdEvidenceMutation,
  usePutApiV2ManualTestRunsByRunIdScenariosOrderMutation,
  usePostApiV2ManualTestRunsByRunIdScenariosBulkMutation,
  usePutApiV2ManualTestRunsByRunIdScenariosAndScenarioIdResultMutation,
  usePatchApiV2ManualTestRunsByRunIdScenariosAndScenarioIdAssigneeMutation,
  usePostApiV2ManualTestRunsByRunIdCompleteMutation,
  usePostApiV2ManualTestRunsByRunIdReopenMutation,
  useGetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesQuery,
  useLazyGetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesQuery,
  usePostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesMutation,
  usePatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdMutation,
  useDeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdMutation,
} = injectedRtkApi;
