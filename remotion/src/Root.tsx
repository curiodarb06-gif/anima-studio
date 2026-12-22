import { Freeze, useCurrentFrame } from "remotion";
import { Mostruario, TOTAL } from "./Mostruario";
import { Suave, TOTAL_SUAVE } from "./Suave";
import { CenaPraia } from "./CenaPraia";
import { CenaMercado } from "./CenaMercado";
import { CenaParque } from "./CenaParque";
import { CenaNoite } from "./CenaNoite";
import { CenaSala } from "./CenaSala";
import { Composition } from "remotion";
import { TesteRua } from "./TesteRua";
import { Cena3D } from "./Cena3D";
import { CenaPoco } from "./CenaPoco";
import { DURACAO, VideoLucas } from "./VideoLucas";

// Mesmo vídeo em 24 qps: cada quadro aponta para o instante equivalente do original em 30.
const Lucas24: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Freeze frame={Math.floor((f * 30) / 24)}>
      <VideoLucas />
    </Freeze>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Lucas" component={VideoLucas} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
      <Composition id="Mostruario" component={Mostruario} durationInFrames={Math.round(TOTAL * 24)} fps={24} width={1280} height={720} />
      <Composition id="Suave" component={Suave} durationInFrames={Math.round(TOTAL_SUAVE * 30)} fps={30} width={1280} height={720} />
      <Composition id="TesteRua" component={TesteRua} durationInFrames={30} fps={30} width={1920} height={1080} />
      <Composition id="RuaNoite" component={CenaNoite} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="Parque" component={CenaParque} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="Mercado" component={CenaMercado} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="Praia" component={CenaPraia} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="Lucas24" component={Lucas24} durationInFrames={DURACAO} fps={24} width={1920} height={1080} />
      <Composition id="Sala" component={CenaSala} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="PocoAngulos" component={() => <CenaPoco angulos />} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="Poco" component={CenaPoco} durationInFrames={240} fps={30} width={1920} height={1080} />
      <Composition id="Cena3D" component={Cena3D} durationInFrames={240} fps={30} width={1920} height={1080} />
    </>
  );
};
