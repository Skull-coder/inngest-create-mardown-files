import { inngest } from "./client";
import { client as deepseekClient } from "@/config/ai";
import fs from "fs/promises";
import path from "path";

export const generateMarkdownFileFromTopic = inngest.createFunction(
  {
    id: "generate-markdown-file-from-topic",
    triggers: {
      event: "app/markdown.created",
    },
  },
  async ({ event, step }) => {
    // 1. Grab `path` from event.data (renamed to customPath so it doesn't conflict with the Node 'path' module)
    const { topic, subTopics, path: customPath } = event.data;

    const markdown = await step.run("generate-markdown", async () => {
      const response = await deepseekClient.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant that explains topics and its given subtopics. explanation needs a title, a brief introduction, and a list of subtopics with their descriptions in short and concise language. each subtopic should only contain maximum 5 points. The explanation should be well-structured and easy to read.",
          },
          {
            role: "user",
            content: `Explain the topic "${topic}" and its subtopics: ${subTopics.join(", ")}`,
          },
        ],
      });

      const content = response.choices[0].message.content;

      if (!content) {
        throw new Error("AI returned null content");
      }
      return content;
    });

    await step.run("save-markdown", async () => {
      if (!customPath) {
        throw new Error("Custom path is required to save the markdown file.");
      }

      const filePath = path.resolve(process.cwd(), customPath, `${topic}.md`);

      const dirPath = path.dirname(filePath);

      await fs.mkdir(dirPath, {
        recursive: true,
      });

      await fs.writeFile(filePath, markdown, "utf8");

      return filePath;
    });

    return { message: `Markdown file created for topic ${topic}` };
  },
);

export const functions = [generateMarkdownFileFromTopic];
