import { NextResponse } from "next/server";
import { z } from "zod";
import { inngest } from "../../../inngest/client";

const topicSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  subTopics: z.array(z.string().min(1)).min(1, "At least one subtopic is required"),
  path: z.string().min(1, "File path is required"),
});

type TopicRequest = z.infer<typeof topicSchema>;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated: TopicRequest = topicSchema.parse(body);

    const { topic, subTopics, path } = validated;

    await inngest.send({
      name: "app/markdown.created",
      data: { topic, subTopics, path },
    });

    return NextResponse.json({ message: `Event sent for ${topic} .md file creation` });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}