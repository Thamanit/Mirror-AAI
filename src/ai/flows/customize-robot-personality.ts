'use server';
/**
 * @fileOverview A Genkit flow for customizing a Cobot's personality based on a text prompt.
 *
 * - customizeRobotPersonality - A function that handles the Cobot personality customization process.
 * - CustomizeRobotPersonalityInput - The input type for the customizeRobotPersonality function.
 * - CustomizeRobotPersonalityOutput - The return type for the customizeRobotPersonality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CustomizeRobotPersonalityInputSchema = z.object({
  personalityPrompt: z
    .string()
    .describe(
      "A text prompt describing the desired personality and communication style for the Cobot. E.g., 'A friendly and safety-focused assistant that enjoys helping with construction tasks.'"
    ),
});
export type CustomizeRobotPersonalityInput = z.infer<
  typeof CustomizeRobotPersonalityInputSchema
>;

const CustomizeRobotPersonalityOutputSchema = z.object({
  personalityDescription: z
    .string()
    .describe(
      'A detailed description of the Cobot\'s overall personality and character.'
    ),
  communicationStyle: z
    .string()
    .describe(
      'A description of how the Cobot communicates, including tone, verbosity, and common phrases.'
    ),
  keyTraits: z
    .array(z.string())
    .describe('A list of distinct personality traits the Cobot possesses.'),
  exampleDialog: z
    .string()
    .describe(
      'An example of a short dialogue demonstrating the Cobot\'s personality and communication style.'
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
  prompt: `You are an advanced AI assistant specializing in designing Cobot (Collaborative Robot) personalities. Cobots are small, safe, and designed to work closely with humans.

Based on the user's prompt, create a detailed personality profile for a Cobot. This profile should include:
1.  A general description of its personality (emphasizing collaboration and safety).
2.  Its typical communication style (supportive, helpful, and concise).
3.  A list of 3-5 key personality traits.
4.  A short example dialogue (2-3 turns) that clearly demonstrates its collaborative nature.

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
