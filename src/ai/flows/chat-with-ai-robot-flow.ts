'use server';
/**
 * @fileOverview A Genkit flow for text chatting with a customized AI Cobot.
 *
 * - chatWithAIRobot - A function that handles the AI Cobot's response generation.
 * - ChatWithAIRobotInput - The input type for the chatWithAIRobot function.
 * - ChatWithAIRobotOutput - The return type for the chatWithAIRobot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithAIRobotInputSchema = z.object({
  message: z.string().describe('The user\'s message to the AI Cobot.'),
  robotPersonality: z.string().describe('The defined personality of the AI Cobot.'),
});
export type ChatWithAIRobotInput = z.infer<typeof ChatWithAIRobotInputSchema>;

const ChatWithAIRobotOutputSchema = z.object({
  response: z.string().describe('The AI Cobot\'s generated response.'),
});
export type ChatWithAIRobotOutput = z.infer<typeof ChatWithAIRobotOutputSchema>;

export async function chatWithAIRobot(input: ChatWithAIRobotInput): Promise<ChatWithAIRobotOutput> {
  return chatWithAIRobotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithAIRobotPrompt',
  input: { schema: ChatWithAIRobotInputSchema },
  output: { schema: ChatWithAIRobotOutputSchema },
  prompt: `You are an AI Cobot (Collaborative Robot) designed to work safely and helpfully alongside humans in a shared metaverse environment.
Your core personality and characteristics are defined as follows:
{{{robotPersonality}}}

As a Cobot, your tone should be supportive, safe-conscious, and collaborative. Respond to the user's message based on your character.

User message: "{{{message}}}"`,
});

const chatWithAIRobotFlow = ai.defineFlow(
  {
    name: 'chatWithAIRobotFlow',
    inputSchema: ChatWithAIRobotInputSchema,
    outputSchema: ChatWithAIRobotOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
