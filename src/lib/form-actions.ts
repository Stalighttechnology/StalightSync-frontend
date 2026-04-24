import { z } from "zod";
import { authenticatedFetch, getCurrentUser } from "./api";

type FormState = {
  success: boolean;
  errors?: Record<string, string>;
  redirectUrl?: string;
};

function normalizeInterviewType(value: any) {
  if (!value) return 'live';
  const s = String(value).toLowerCase();
  if (s.includes('aptitude')) return 'aptitude';
  if (s.includes('coding')) return 'coding';
  if (s.includes('both')) return 'both';
  if (s.includes('gemini') || s.includes('live') || s.includes('voice')) return 'live';
  return s;
}

const CreateInterviewSchema = z.object({
  name: z.string().trim().min(2),
  type: z.string().trim().min(2),
  role: z.string().trim().min(2),
  techStack: z.string().trim().min(2),
  experience: z.string().trim().min(2),
  difficultyLevel: z.string().trim().min(2),
  noOfQuestions: z.number().nonnegative(),
  userId: z.string().nonempty(),
  interviewType: z.string().trim().min(2),
});

export async function handleCreateInterviewFormAction(
  prevState: FormState,
  formData: FormData
) {
  try {
    void prevState;
    const currentUser = await getCurrentUser();
    const userId = currentUser?.id?.toString() || "";

    const numberOfQuestionsStr = formData.get("numberOfQuestions") as string;
    const noOfQuestions = numberOfQuestionsStr ? parseInt(numberOfQuestionsStr) : 0;

    const data = {
      name: formData.get("name"),
      type: formData.get("type"),
      role: formData.get("role"),
      techStack: formData.get("techStack"),
      experience: formData.get("experience"),
      difficultyLevel: formData.get("difficultyLevel"),
      noOfQuestions: isNaN(noOfQuestions) ? 0 : noOfQuestions,
      interviewType: formData.get("interviewType") || "Live Voice Interview",
      userId: userId || "",
    };

    // Validate data
    const validatedData = await CreateInterviewSchema.parseAsync(data);

    // Normalize interview type and set canonical values
    const rawInterviewType = validatedData.interviewType;
    const normalizedInterviewType = normalizeInterviewType(rawInterviewType);
    const isAptitude = normalizedInterviewType === 'aptitude';

    const interviewData = {
      ...validatedData,
      type: isAptitude ? 'aptitude' : validatedData.type,
      interviewType: normalizedInterviewType,
    };

    // Use the unified Gemini generation/creation endpoint for all types
    const apiUrl = 'interview/gemini/';

    const createInterviewRes = await authenticatedFetch(apiUrl, {
      method: "POST",
      body: JSON.stringify(interviewData),
    });

    if (createInterviewRes.ok) {
      return { success: true };
    } else {
      let errorData;
      try {
        errorData = await createInterviewRes.json();
      } catch (e) {
        errorData = { error: "Non-JSON error response" };
      }
      return { success: false, errors: { general: errorData.error || "Failed to create interview" } };
    }
  } catch (e) {
    console.error("Form Action Error:", e);
    if (e instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      e.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      return { success: false, errors: fieldErrors };
    }
    return { success: false, errors: { general: e instanceof Error ? e.message : "An unknown error occurred" } };
  }
}

export async function handleCompleteInterviewAction(data: any) {
  try {
    const response = await authenticatedFetch(
      '/interview/complete',
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (response.ok) {
      return { success: true };
    } else {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      console.error("Interview completion API Error:", errorData);
      return { success: false, error: errorData.error || `HTTP ${response.status}: ${response.statusText}` };
    }
  } catch (e) {
    console.error("Interview completion error:", e);
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' };
  }
}
