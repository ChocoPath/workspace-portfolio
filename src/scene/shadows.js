// Parts thinner than this in their second-largest dimension (sketchbook lines, LEDs, ports) don't
// cast shadows: theirs would be invisible, and every caster is drawn again in each shadow pass.
export const castsShadow = (args) => [...args].sort((a, b) => b - a)[1] >= 0.06;
