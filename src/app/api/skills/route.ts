import {
  apiErrorResponse,
  readJsonBody,
} from "@/lib/apiUtils";
import {
  isSkillUpdate,
  isSkillWriteInput,
} from "@/lib/portfolioTypes";
import {
  createSkill,
  deleteSkill,
  updateSkill,
} from "@/lib/portfolioStore";

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = await readJsonBody(request);
    if (!isSkillWriteInput(payload)) {
      return Response.json(
        { error: "Skill requires a name and a valid active/learning status." },
        { status: 400 },
      );
    }
    return Response.json(createSkill(payload), { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "Unable to create the skill.");
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    const payload = await readJsonBody(request);
    if (!isSkillUpdate(payload)) {
      return Response.json(
        { error: "Skill updates require an id, name, and valid status." },
        { status: 400 },
      );
    }

    const skill = updateSkill(payload.id, payload);
    if (!skill) {
      return Response.json({ error: "Skill not found." }, { status: 404 });
    }
    return Response.json(skill);
  } catch (error) {
    return apiErrorResponse(error, "Unable to update the skill.");
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id?.trim()) {
      return Response.json(
        { error: "Skill id query parameter is required." },
        { status: 400 },
      );
    }
    if (!deleteSkill(id)) {
      return Response.json({ error: "Skill not found." }, { status: 404 });
    }
    return Response.json({ deleted: true, id });
  } catch (error) {
    return apiErrorResponse(error, "Unable to delete the skill.");
  }
}
