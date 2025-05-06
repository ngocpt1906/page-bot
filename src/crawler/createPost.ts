import { findAndClickElement, goToGroup, initializeBrowser } from "./crawler";
import { WRITE_SOMETHING_BUTTON } from "./selecter";

export async function createPost(groupId: string): Promise<void> {
  console.log("🚀 ~ createPost ~ groupId:", groupId);
  const page = await initializeBrowser();
  if (!page) return;
  await goToGroup(page, groupId);
  console.log("go to group");
  await findAndClickElement(page, WRITE_SOMETHING_BUTTON);
  console.log("click write something");
}
