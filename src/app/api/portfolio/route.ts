import {
  apiErrorResponse,
  readJsonBody,
} from "@/lib/apiUtils";
import {
  isPortfolioUpdate,
} from "@/lib/portfolioTypes";
import {
  getPortfolioData,
  updatePortfolioData,
} from "@/lib/portfolioStore";

export async function GET(): Promise<Response> {
  try {
    return Response.json(getPortfolioData(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiErrorResponse(error, "Unable to read the portfolio.");
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const payload = await readJsonBody(request);
    if (!isPortfolioUpdate(payload)) {
      return Response.json(
        {
          error:
            "Provide a valid profile and/or an achievements array with id, title, value, and kind.",
        },
        { status: 400 },
      );
    }

    return Response.json(updatePortfolioData(payload), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiErrorResponse(error, "Unable to update the portfolio.");
  }
}
