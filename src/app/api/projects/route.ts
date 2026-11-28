import {
  apiErrorResponse,
  readJsonBody,
} from "@/lib/apiUtils";
import {
  isProjectUpdate,
  isProjectWriteInput,
} from "@/lib/portfolioTypes";
import {
  createProject,
  deleteProject,
  updateProject,
} from "@/lib/portfolioStore";

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = await readJsonBody(request);
    if (!isProjectWriteInput(payload)) {
      return Response.json(
        {
          error:
            "Project requires title, category, four-digit year, description, skills, API usage notes, and a GitHub repository URL.",
        },
        { status: 400 },
      );
    }

    return Response.json(createProject(payload), { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "Unable to create the project.");
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const payload = await readJsonBody(request);
    if (!isProjectUpdate(payload)) {
      return Response.json(
        { error: "Project updates require an id and valid project fields." },
        { status: 400 },
      );
    }

    const project = updateProject(payload.id, payload);
    if (!project) {
      return Response.json({ error: "Project not found." }, { status: 404 });
    }
    return Response.json(project);
  } catch (error) {
    return apiErrorResponse(error, "Unable to update the project.");
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id?.trim()) {
      return Response.json(
        { error: "Project id query parameter is required." },
        { status: 400 },
      );
    }
    if (!deleteProject(id)) {
      return Response.json({ error: "Project not found." }, { status: 404 });
    }
    return Response.json({ deleted: true, id });
  } catch (error) {
    return apiErrorResponse(error, "Unable to delete the project.");
  }
}
