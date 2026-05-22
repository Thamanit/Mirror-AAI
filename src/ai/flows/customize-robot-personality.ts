'use server';
/**
 * @fileOverview A Genkit flow for customizing a robot's personality based on a text prompt.
 *
 * - customizeRobotPersonality - A function that handles the robot personality customization process.
 * - CustomizeRobotPersonalityInput - The input type for the customizeRobotPersonality function.
 * - CustomizeRobotPersonalityOutput - The return type for the customizeRobotPersonality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CustomizeRobotPersonalityInputSchema = z.object({
  personalityPrompt: z
    .string()
    .describe(
      "A text prompt describing the desired personality and communication style for the robot. E.g., 'A witty, sarcastic robot with a dry sense of humor that answers concisely.'"
    ),
});
export type CustomizeRobotPersonalityInput = z.infer<
  typeof CustomizeRobotPersonalityInputSchema
>;

const CustomizeRobotPersonalityOutputSchema = z.object({
  personalityDescription: z
    .string()
    .describe(
      'A detailed description of the robot\'s overall personality and character.'
    ),
  communicationStyle: z
    .string()
    .describe(
      'A description of how the robot communicates, including tone, verbosity, and common phrases.'
    ),
  keyTraits: z
    .array(z.string())
    .describe('A list of distinct personality traits the robot possesses.'),
  exampleDialog: z
    .string()
    .describe(
      'An example of a short dialogue demonstrating the robot\'s personality and communication style.'
    ),
});
export type CustomizeRobotPersonalityOutput = z.infer<
  typeof CustomizeRobotPersonalityOutputSchema
>;

export async function customizeRobotPersonality(
  input: CustomizeRobotPersonalityInput
): Promise<CustomizeRobotPersonalityOutput> {
  return customizeRobotPersonalityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'customizeRobotPersonalityPrompt',
  input: {schema: CustomizeRobotPersonalityInputSchema},
  output: {schema: CustomizeRobotPersonalityOutputSchema},
  prompt: `You are an advanced AI assistant specializing in designing robot personalities.

Based on the user's prompt, create a detailed personality profile for a robot. This profile should include:
1.  A general description of its personality and character.
2.  Its typical communication style (e.g., formal, casual, verbose, concise, witty, serious).
3.  A list of 3-5 key personality traits.
4.  A short example dialogue (2-3 turns) that clearly demonstrates its personality and communication style.

User's desired personality: """{{{personalityPrompt}}}"""

Format your output as a JSON object matching the provided schema.`,
});

const customizeRobotPersonalityFlow = ai.defineFlow(
  {
    name: 'customizeRobotPersonalityFlow',
    inputSchema: CustomizeRobotPersonalityInputSchema,
    outputSchema: CustomizeRobotPersonalityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
