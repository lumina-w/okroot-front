import { request, apiRoutes } from '@/shared/api';
import type { AnalyzeRequest, AnalyzeResponse } from '@/types/scanner';

export const scannerApi = {
  analyze(req: AnalyzeRequest): Promise<AnalyzeResponse> {
    return request<AnalyzeResponse>(apiRoutes.scanner.analyze, {
      method: 'POST',
      body: req,
    });
  },
};
