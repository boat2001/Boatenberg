import sharp from "sharp";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const src = join(root, "images", "profile-favicon-source.png");

const face = sharp(src).rotate().resize(512, 512, { fit: "cover", position: "attention" });

await face.clone().resize(32, 32).png().toFile(join(root, "images", "favicon-32.png"));
await face.clone().resize(16, 16).png().toFile(join(root, "images", "favicon-16.png"));
await face.clone().resize(180, 180).png().toFile(join(root, "images", "apple-touch-icon.png"));
await face.clone().resize(96, 96).png().toFile(join(root, "images", "brand-avatar.png"));
