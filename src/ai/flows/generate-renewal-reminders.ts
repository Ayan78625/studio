'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating personalized membership renewal reminders.
 *
 * - generateRenewalReminders - A function that handles the generation of renewal reminder messages and subject lines.
 * - GenerateRenewalRemindersInput - The input type for the generateRenewalReminders function.
 * - GenerateRenewalRemindersOutput - The return type for the generateRenewalReminders function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRenewalRemindersInputSchema = z.object({
  memberName: z.string().describe("The full name of the member."),
  membershipPlan: z.string().describe("The member's current membership plan (e.g., '1-month', '3-month', '6-month', '12-month')."),
  endDate: z.string().describe("The end date of the member's current membership, formatted as a readable date string (e.g., 'January 1, 2024')."),
  daysUntilExpiry: z.number().int().positive().describe("The number of days until the membership expires."),
  gymName: z.string().default("StrideAdmin").describe("The name of the gym, defaulting to 'StrideAdmin' if not provided."),
});
export type GenerateRenewalRemindersInput = z.infer<typeof GenerateRenewalRemindersInputSchema>;

const GenerateRenewalRemindersOutputSchema = z.object({
  reminderMessage: z.string().describe("A personalized and engaging membership renewal reminder message."),
  subjectLines: z.array(z.string()).describe("An array of suggested subject lines for the renewal reminder email/message."),
});
export type GenerateRenewalRemindersOutput = z.infer<typeof GenerateRenewalRemindersOutputSchema>;

const renewalReminderPrompt = ai.definePrompt({
  name: 'renewalReminderPrompt',
  input: { schema: GenerateRenewalRemindersInputSchema },
  output: { schema: GenerateRenewalRemindersOutputSchema },
  prompt: `You are an AI assistant for a gym called "{{gymName}}". Your task is to generate a personalized and engaging membership renewal reminder message for a member.

The message should encourage the member to renew their membership, highlight the benefits of continuing their fitness journey with {{gymName}}, and provide clear call-to-actions.
The tone should be friendly, encouraging, and professional.

Member Details:
- Name: {{{memberName}}}
- Current Plan: {{{membershipPlan}}}
- Membership End Date: {{{endDate}}}
- Days Until Expiry: {{{daysUntilExpiry}}} days

Craft a message that:
1. Greets the member by name.
2. Reminds them their membership is expiring soon on {{{endDate}}}.
3. Encourages them to continue their fitness journey with {{gymName}}.
4. Briefly mentions the benefits of staying active and part of the {{gymName}} community.
5. Provides a clear call to action on how to renew.
6. Maintains a positive and encouraging tone.

Also, suggest 3-5 engaging subject lines for an email or message.

Example of what to generate:
{
  "reminderMessage": "Hi John Doe, your 1-month membership with StrideAdmin is expiring on January 1, 2025. Don't let your fitness journey pause! Renew today and continue to enjoy our state-of-the-art facilities and supportive community. Visit our front desk or website to renew.",
  "subjectLines": [
    "Your StrideAdmin Membership is Ending Soon!",
    "Don't Miss Out! Renew Your StrideAdmin Membership",
    "Time to Renew Your Fitness Journey with StrideAdmin"
  ]
}

Ensure the output is valid JSON according to the provided schema.`,
});

const generateRenewalRemindersFlow = ai.defineFlow(
  {
    name: 'generateRenewalRemindersFlow',
    inputSchema: GenerateRenewalRemindersInputSchema,
    outputSchema: GenerateRenewalRemindersOutputSchema,
  },
  async (input) => {
    const { output } = await renewalReminderPrompt(input);
    return output!;
  }
);

export async function generateRenewalReminders(
  input: GenerateRenewalRemindersInput
): Promise<GenerateRenewalRemindersOutput> {
  return generateRenewalRemindersFlow(input);
}
