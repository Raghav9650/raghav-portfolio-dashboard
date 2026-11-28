export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiRequestError("Request body must contain valid JSON.");
  }
}

export function apiErrorResponse(error: unknown, context: string): Response {
  if (error instanceof ApiRequestError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  console.error(context, error);
  return Response.json({ error: "Internal server error." }, { status: 500 });
}
