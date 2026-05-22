'use server';
/**
 * @fileOverview A Genkit flow for text chatting with a customized AI robot.
 *
 * - chatWithAIRobot - A function that handles the AI robot's response generation.
 * - ChatWithAIRobotInput - The input type for the chatWithAIRobot function.
 * - ChatWithAIRobotOutput - The return type for the chatWithAIRobot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithAIRobotInputSchema = z.object({
  message: z.string().describe('The user\'s message to the AI robot.'),
  robotPersonality: z.string().describe('The defined personality of the AI robot.'),
});
export type ChatWithAIRobotInput = z.infer<typeof ChatWithAIRobotInputSchema>;

const ChatWithAIRobotOutputSchema = z.object({
  response: z.string().describe('The AI robot\'s generated response.'),
});
export type ChatWithAIRobotOutput = z.infer<typeof ChatWithAIRobotOutputSchema>;

export async function chatWithAIRobot(input: ChatWithAIRobotInput): Promise<ChatWithAIRobotOutput> {
  return chatWithAIRobotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithAIRobotPrompt',
  input: { schema: ChatWithAIRobotInputSchema },
  output: { schema: ChatWithAIRobotOutputSchema },
  prompt: `You are an AI robot designed for interactive conversation.\nYour core personality and characteristics are defined as follows:\n{{{robotPersonality}}}\n\nBased on your defined personality, respond to the user's message. Ensure your response is consistent with your character.\n\nUser message: "{{{message}}}"`,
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
