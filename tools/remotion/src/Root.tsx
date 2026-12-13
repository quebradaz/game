import React from "react";
import { Composition } from "remotion";
import { MenuFundo, menuFundoDuracao, MENU_FPS } from "./MenuFundo";
import { Intro, INTRO_DUR, INTRO_FPS } from "./Intro";
import { Short, PATCH_2929, shortDur, SFPS } from "./Short";

// Composições do estúdio. "MenuFundo" é o vídeo que roda atrás do menu inicial do jogo.
export const Root: React.FC = () => (
  <>
    <Composition id="MenuFundo" component={MenuFundo} durationInFrames={menuFundoDuracao()} fps={MENU_FPS} width={960} height={540} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_DUR} fps={INTRO_FPS} width={1280} height={720} />
    <Composition id="ShortPatch2929" component={Short as any} durationInFrames={shortDur(PATCH_2929)} fps={SFPS} width={1080} height={1920} defaultProps={{ scenes: PATCH_2929, v: "29.29", music: "menu.mp3" }} />
  </>
);
