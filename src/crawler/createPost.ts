import {
  findAndClickElement,
  findElement,
  findElementByAttribute,
  goToGroup,
  initializeBrowser,
  waitForText,
  writeContent,
} from "./crawler";
import { WRITE_SOMETHING_BUTTON, TEXT_AREA } from "./selecter";

export async function createFacebookPost(
  groupId: string,
  content: string
): Promise<void> {
  console.log("🚀 ~ createPost ~ groupId:", groupId, content);
  const page = await initializeBrowser();
  if (!page) return;
  await goToGroup(page, groupId);
  console.log("go to group");
  const test = await findAndClickElement(page, WRITE_SOMETHING_BUTTON)
  console.log("🚀 ~ createFacebookPost ~ test:", test)

  const textArea = await findElement(page, TEXT_AREA);
  if (!textArea) return;
  await writeContent(textArea, content);
  const postButton = await findElementByAttribute(page, "aria-label", "Post");
  if (!postButton) return;
  await postButton.click();
  console.log("click post");
  await waitForText(
    page,
    "Thanks for your post! It's been submitted to group admins for approval."
  );
  console.log("done");
}
