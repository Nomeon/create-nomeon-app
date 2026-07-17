import gradient from "gradient-string";

const blue = "#155dfc";
const teal = "#00d5be";
const nomeonGradient = gradient([blue, teal]);

const logo = String.raw`
 _   _                           
| \ | | ___  _ __ ___   ___   ___  _ ___
|  \| |/ _ \| '_ \ _ \ / _ \ / _ \| '_  \
| |\  | (_) | | | | | |  __/| (_) | | | |
|_| \_|\___/|_| |_| |_|\___| \___/|_| |_|
`;

export function printLogo() {
  return nomeonGradient.multiline(logo);
}