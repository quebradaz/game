import React from "react";
import { Composition } from "remotion";
import { MenuFundo, menuFundoDuracao, MENU_FPS } from "./MenuFundo";
import { Intro, INTRO_DUR, INTRO_FPS } from "./Intro";
import { Abertura, ABERTURA_DUR, Faixa, FAIXA_DUR, Fundo, FUNDO_DUR, SITE_FPS } from "./Site";

// Composições do estúdio. "MenuFundo" é o vídeo que roda atrás do menu inicial do jogo.
export const Root: React.FC = () => (
  <>
    <Composition id="MenuFundo" component={MenuFundo} durationInFrames={menuFundoDuracao()} fps={MENU_FPS} width={960} height={540} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_DUR} fps={INTRO_FPS} width={1280} height={720} />
    <Composition id="AberturaSite" component={Abertura} durationInFrames={ABERTURA_DUR} fps={SITE_FPS} width={1280} height={720} />
    <Composition id="AberturaSiteVertical" component={Abertura} durationInFrames={ABERTURA_DUR} fps={SITE_FPS} width={720} height={1280} />
    <Composition id="FundoSite" component={Fundo} durationInFrames={FUNDO_DUR} fps={SITE_FPS} width={1280} height={720} />
    <Composition id="FundoSiteVertical" component={Fundo} durationInFrames={FUNDO_DUR} fps={SITE_FPS} width={720} height={1280} />
    <Composition id="FaixaRepo" component={Faixa} durationInFrames={FAIXA_DUR} fps={SITE_FPS} width={1280} height={440} />
  </>
);
