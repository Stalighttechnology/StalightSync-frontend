import { authenticatedFetch } from './api';

interface User {
  id: string;
  name: string | null;
  email: string;
  password: string | null;
  image: string | null;
  role: string; // "admin", "batch_admin", or "student"
  batchId: string | null; // For students, the batch they belong to
  created_at: string;
  updated_at: string;
  summary: string | null;
  workExperience: string | null;
  projects: string | null;
  skills: string | null;
  education: string | null;
  certifications: string | null;
}

// User operations
export const createUser = async (userData: any) => {
  // User creation is handled by Django signup endpoint
  throw new Error('Use CreateNewUser from @/lib/users instead');
};

// Get user with interviews, feedback, and problem submissions
export const getUserWithInterviewsAndFeedback = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`users/${userId}/`);
    if (!response.ok) {
      return null;
    }
    const userData = await response.json();
    
    // Get user's interviews
    const interviewsResponse = await authenticatedFetch('interview/getall/');
    const interviews = interviewsResponse.ok ? await interviewsResponse.json() : [];
    
    // Get user's feedback
    const feedbackResponse = await authenticatedFetch('feedback/');
    const feedback = feedbackResponse.ok ? await feedbackResponse.json() : [];
    
    // Get user's problem submissions
    const submissionsResponse = await authenticatedFetch('problem-submissions/');
    const rawSubmissions = submissionsResponse.ok ? await submissionsResponse.json() : [];
    
    // Parse problem_id into components
    const problemSubmissions = rawSubmissions.map((sub: any) => {
      const parts = sub.problem_id.split('-');
      if (parts.length >= 3) {
        return {
          problemType: parts[0],
          topic: parts.slice(1, -1).join('-'), // in case topic has hyphens
          problemId: parts[parts.length - 1],
          ...sub
        };
      }
      return sub; // fallback
    });
    
    return {
      id: userId,
      ...userData,
      interviews: interviews,
      feedBack: feedback,
      problemSubmissions: problemSubmissions
    };
  } catch (error) {
    console.error("Error getting user with interviews and feedback:", error);
    return null;
  }
};

// Get user by ID with basic info
export const getUserByIdBasic = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`users/${userId}/`);
    if (!response.ok) {
      return null;
    }
    const userData = await response.json();
    return { 
      id: userData.id, 
      name: userData.name, 
      email: userData.email, 
      image: userData.image 
    };
  } catch (error) {
    console.error("Error getting user by ID:", error);
    return null;
  }
};

// Get user by email
export const getUserByEmail = async (email: string) => {
  try {
    const response = await authenticatedFetch(`users/?email=${encodeURIComponent(email)}`);
    if (!response.ok) {
      return null;
    }
    const users = await response.json();
    return users.length > 0 ? users[0] : null;
  } catch (error) {
    console.error("Error getting user by email:", error);
    return null;
  }
};

// Get interviews by user ID
export const getInterviewsByUserIdBasic = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`/api/interview/getbyuser/${userId}/`);
    if (!response.ok) {
      throw new Error(`Failed to fetch interviews: ${response.status}`);
    }
    const interviews = await response.json();

    // Transform snake_case to camelCase and sort by createdAt descending
    const transformedInterviews = interviews.map((interview: any) => ({
      id: interview.id,
      isCompleted: interview.is_completed,
      createdAt: interview.created_at
    }));

    // Sort by createdAt in descending order
    transformedInterviews.sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    });

    return transformedInterviews;
  } catch (error) {
    console.error("Error getting interviews by user ID:", error);
    return [];
  }
};;

// Get all users with feedback for leaderboard
export const getAllUsersWithFeedback = async () => {
  try {
    const response = await authenticatedFetch('users/with-feedback/');
    if (!response.ok) {
      throw new Error(`Failed to fetch users with feedback: ${response.status}`);
    }
    const users = await response.json();
    return users;
  } catch (error) {
    console.error("Error getting all users with feedback:", error);
    return [];
  }
};

export const getAllUsersWithProblemSubmissions = async () => {
  try {
    const response = await authenticatedFetch('users-with-submissions/');
    if (!response.ok) {
      throw new Error(`Failed to fetch users with submissions: ${response.status}`);
    }
    const users = await response.json();
    return users;
  } catch (error) {
    console.error("Error getting all users with problem submissions:", error);
    return [];
  }
};

// Helper functions for role checking
export const isAdmin = (user: User | null): boolean => {
  return user?.role === "admin";
};

export const isRegularUser = (user: User | null): boolean => {
  return user?.role === "user" || !user?.role; // Default to user if no role
};

export const getUserById = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`users/${userId}/`);
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error("Error getting user by ID:", error);
    return null;
  }
};

export const updateUserProfile = async (userId: string, profileData: any) => {
  try {
    const response = await authenticatedFetch('profile/update/', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
    if (!response.ok) {
      throw new Error('Failed to update profile');
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

// Interview operations
export const createInterview = async (interviewData: any) => {
  try {
    const response = await authenticatedFetch('interview/create/', {
      method: 'POST',
      body: JSON.stringify(interviewData),
    });
    if (!response.ok) {
      throw new Error('Failed to create interview');
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating interview:", error);
    throw error;
  }
};

export const getInterviewById = async (interviewId: string) => {
  try {
    const response = await authenticatedFetch(`interview/get/${interviewId}/`);
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error("Error getting interview by ID:", error);
    return null;
  }
};

export const getInterviewsByUserId = async (userId: string) => {
  try {
    const response = await authenticatedFetch('interview/getall/');
    if (!response.ok) {
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error getting interviews by user ID:", error);
    return [];
  }
};

export const updateInterview = async (interviewId: string, updateData: any) => {
  try {
    const response = await authenticatedFetch(`interviews/${interviewId}/`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    });
    if (!response.ok) {
      throw new Error('Failed to update interview');
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating interview:", error);
    throw error;
  }
};

// Interview Assignment operations
interface InterviewAssignment {
  id: string;
  interviewId: string;
  userId: string;
  assignedAt: Date;
  completed: boolean;
  score?: number;
}

export const createInterviewAssignment = async (interviewId: string, userId: string) => {
  try {
    const response = await authenticatedFetch('assignments/', {
      method: 'POST',
      body: JSON.stringify({
        interview: interviewId,
        user: userId,
        completed: false
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to create assignment: ${response.status}`);
    }

    const assignment = await response.json();
    return assignment;
  } catch (error) {
    console.error("Error creating interview assignment:", error);
    throw error;
  }
};

export const getInterviewAssignments = async (interviewId: string) => {
  try {
    const response = await authenticatedFetch(`/api/assignments/?interview=${interviewId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch assignments: ${response.status}`);
    }
    const assignments = await response.json();
    return assignments;
  } catch (error) {
    console.error("Error getting interview assignments:", error);
    return [];
  }
};

// Get assignments by userId
export const getAssignmentsByUserId = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`/api/assignments/?user=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch assignments: ${response.status}`);
    }
    const assignments = await response.json();
    return assignments;
  } catch (error) {
    console.error("Error getting assignments by user ID:", error);
    return [];
  }
};

export const getAllInterviewAssignments = async () => {
  try {
    const response = await authenticatedFetch('assignments/');
    if (!response.ok) {
      throw new Error(`Failed to fetch assignments: ${response.status}`);
    }
    const assignments = await response.json();
    return assignments;
  } catch (error) {
    console.error("Error getting all interview assignments:", error);
    return [];
  }
};

export const removeInterviewAssignment = async (assignmentId: string) => {
  try {
    const response = await authenticatedFetch(`/api/assignments/${assignmentId}/`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Failed to delete assignment: ${response.status}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Error removing interview assignment:", error);
    throw error;
  }
};

export const updateAssignmentCompletion = async (assignmentId: string, completed: boolean, score?: number) => {
  try {
    const updateData: any = {
      completed
    };

    if (score !== undefined) {
      updateData.score = score;
    }

    const response = await authenticatedFetch(`/api/assignments/${assignmentId}/`, {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      throw new Error(`Failed to update assignment: ${response.status}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating assignment completion:", error);
    throw error;
  }
};

// Interview feedback operations
export const createInterviewFeedback = async (feedbackData: any) => {
  try {
    const response = await authenticatedFetch('feedback/', {
      method: 'POST',
      body: JSON.stringify(feedbackData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create feedback: ${response.status}`);
    }

    const feedback = await response.json();
    return feedback;
  } catch (error) {
    console.error("Error creating interview feedback:", error);
    throw error;
  }
};

// Problem submission operations
export const createProblemSubmission = async (submissionData: any) => {
  try {
    const response = await authenticatedFetch('problem-submissions/', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create submission: ${response.status}`);
    }

    const submission = await response.json();
    return submission;
  } catch (error) {
    console.error("Error creating problem submission:", error);
    throw error;
  }
};

export const getProblemSubmissionsByUserId = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`/api/problem-submissions/?user=${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch submissions: ${response.status}`);
    }
    const submissions = await response.json();
    return submissions;
  } catch (error) {
    console.error("Error getting problem submissions by user ID:", error);
    return [];
  }
};

// Get all users (for admin assignment feature)
export const getAllUsers = async () => {
  try {
    const response = await authenticatedFetch('admin/users/');
    if (!response.ok) {
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error getting all users:", error);
    return [];
  }
};

// Get interview with assignments (for admin view)
export const getInterviewWithAssignments = async (interviewId: string) => {
  try {
    const interview = await getInterviewById(interviewId);
    if (!interview) return null;
    
    const assignments = await getInterviewAssignments(interviewId);
    
    // Get user details for each assignment
    const assignmentsWithUsers = await Promise.all(
      assignments.map(async (assignment: any) => {
        const user = await getUserByIdBasic(assignment.user);
        return {
          ...assignment,
          user: user ? { id: user.id, name: user.name, email: user.email, image: user.image } : null
        };
      })
    );
    
    return {
      ...interview,
      assignments: assignmentsWithUsers.filter(a => a.user !== null)
    };
  } catch (error) {
    console.error("Error getting interview with assignments:", error);
    return null;
  }
};

// Get all interviews (admin)
export const getAllInterviews = async () => {
  try {
    const response = await authenticatedFetch('interviews/');
    if (!response.ok) {
      throw new Error(`Failed to fetch interviews: ${response.status}`);
    }
    const interviews = await response.json();
    return interviews;
  } catch (error) {
    console.error("Error getting all interviews:", error);
    return [];
  }
};

// Delete user (admin)
export const deleteUser = async (userId: string) => {
  try {
    const response = await authenticatedFetch(`users/${userId}/`, {
      method: 'DELETE',
    });
    return response.ok;
  } catch (error) {
    console.error("Error deleting user:", error);
    return false;
  }
};

// Delete interview (admin)
export const deleteInterview = async (interviewId: string) => {
  try {
    // First, get all assignments for this interview and delete them
    const assignments = await getInterviewAssignments(interviewId);
    const deletePromises = assignments.map((assignment: any) =>
      authenticatedFetch(`/api/assignments/${assignment.id}/`, { method: 'DELETE' })
    );
    await Promise.all(deletePromises);

    // Then delete the interview
    const response = await authenticatedFetch(`/api/interviews/${interviewId}/`, {
      method: 'DELETE'
    });

    return response.ok;
  } catch (error) {
    console.error("Error deleting interview:", error);
    return false;
  }
};

// Batch management functions
export const createBatch = async (batchData: any) => {
  try {
    const response = await authenticatedFetch('batches/', {
      method: 'POST',
      body: JSON.stringify(batchData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create batch: ${response.status}`);
    }

    const batch = await response.json();
    return batch;
  } catch (error) {
    console.error("Error creating batch:", error);
    throw error;
  }
};

export const getAllBatches = async () => {
  try {
    const response = await authenticatedFetch('batches/with-details/');
    if (!response.ok) {
      throw new Error(`Failed to fetch batches: ${response.status}`);
    }
    const batches = await response.json();
    return batches;
  } catch (error) {
    console.error("Error getting all batches:", error);
    return [];
  }
};

export const assignAdminToBatch = async (batchId: string, adminId: string) => {
  try {
    // Update the batch with the new admin
    const response = await authenticatedFetch(`/api/batches/${batchId}/`, {
      method: 'PATCH',
      body: JSON.stringify({
        batch_admin: adminId
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to assign admin to batch: ${response.status}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Error assigning admin to batch:", error);
    throw error;
  }
};

export const getAllAdmins = async () => {
  try {
    const response = await authenticatedFetch('admin/users/');
    if (!response.ok) {
      return [];
    }
    const users = await response.json();
    return users.filter((user: any) => user.role === 'admin' || user.role === 'batch_admin');
  } catch (error) {
    console.error("Error getting all admins:", error);
    return [];
  }
};

export const createAdminUser = async (adminData: any) => {
  try {
    const { email, password, fullname, image, role = "batch_admin" } = adminData;

    const response = await authenticatedFetch('admin/create-admin/', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        name: fullname,
        role
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to create admin: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error creating admin user:", error);
    throw error;
  }
};

// Batch admin functions
export const getBatchStudents = async (batchId: string) => {
  try {
    const response = await authenticatedFetch(`/api/batch/${batchId}/students/`);
    if (!response.ok) {
      throw new Error(`Failed to fetch batch students: ${response.status}`);
    }
    const students = await response.json();
    return students;
  } catch (error) {
    console.error("Error getting batch students:", error);
    return [];
  }
};

export const getBatchAssessmentResults = async (batchId: string) => {
  try {
    const response = await authenticatedFetch(`/api/batch/${batchId}/assessment-results/`);
    if (!response.ok) {
      throw new Error(`Failed to fetch assessment results: ${response.status}`);
    }
    const results = await response.json();
    return results;
  } catch (error) {
    console.error("Error getting batch assessment results:", error);
    return [];
  }
};

export const getBatchStats = async (batchId: string) => {
  try {
    const response = await authenticatedFetch(`/api/batch/${batchId}/stats/`);
    if (!response.ok) {
      throw new Error(`Failed to fetch batch stats: ${response.status}`);
    }
    const stats = await response.json();
    return stats;
  } catch (error) {
    console.error("Error getting batch stats:", error);
    return {
      totalStudents: 0,
      totalInterviews: 0,
      averageScore: 0,
      completionRate: 0,
      topPerformers: 0
    };
  }
};