import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

// Mirrors the brand tokens in src/app/globals.css of the website.
export const theme = {
  font: fontFamily,
  navy: "#172228",
  slate: "#49585F",
  muted: "#8A959B",
  rose: "#C65378",
  roseDeep: "#A13C5D",
  roseLight: "#EFB3C6",
  rosePale: "#F8DCE5",
  sage: "#5F7E75",
  cream: "#FAF7F0",
  white: "#FFFFFF",
  // Signature gradient, the rose equivalent of the reference's blue sweep.
  gradient: "linear-gradient(90deg, #F6D3DF 0%, #C65378 42%, #D9668B 70%, #F2B6C9 100%)",
};

export const FPS = 30;
