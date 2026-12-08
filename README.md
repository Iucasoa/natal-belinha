<div align="center">

<img src="icons/icon-192.png" alt="Ícone do jogo" width="128">

# 🎄 O Natal Mágico da Belinha 🎁

**O vento bagunçou o Natal! Só a Belinha pode salvar a festa.**

Um jogo infantil natalino, em formato de PWA, que roda no navegador e no Android.

### [▶ Jogar agora](https://natal.joaolucas.grupo-01.sd.ufersa.dev.br) &nbsp;•&nbsp; [📱 Baixar o APK](https://natal.joaolucas.grupo-01.sd.ufersa.dev.br/joaolucas.apk)

</div>

---

## 📸 O jogo no celular

| Início | Chuva de presentes | Árvore musical | Trenó voador | Final |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/prints/inicio.jpg" alt="Tela inicial" width="160"> | <img src="docs/prints/fase1.jpg" alt="Fase 1" width="160"> | <img src="docs/prints/fase2.jpg" alt="Fase 2" width="160"> | <img src="docs/prints/fase3.jpg" alt="Fase 3" width="160"> | <img src="docs/prints/final.jpg" alt="Tela final" width="160"> |

## 🎮 Como jogar

| Fase | Desafio | Controle |
|---|---|---|
| 🎁 **Chuva de presentes** | Pegar 10 presentes e estrelas, desviando do carvão | Arrastar o dedo |
| 🎄 **A árvore musical** | Repetir a sequência de bolas que acendem (2, 3 e 4 notas) | Tocar nas bolas |
| 🛷 **O trenó voador** | Entregar 5 presentes nas chaminés | Tocar quando a estrela verde brilhar |

No fim, o Papai Noel agradece, com direito a fogos de artifício. ✨

## 💝 Pensado para crianças

- Sem "game over": errar só dá mais uma chance
- Narração em português das instruções
- Música *Jingle Bells* sintetizada no próprio navegador
- Botões grandes e um botão para desligar o som
- Sem anúncios, sem cadastro e sem coleta de dados

## 🛠️ Tecnologias

- **HTML5 Canvas, CSS e JavaScript puro**, sem bibliotecas: todos os personagens e cenários são desenhados por código
- **Web Audio API** para a música e os efeitos
- **Web Speech API** para a narração
- **Service Worker** e **Web App Manifest** para instalar e jogar offline
- **PWABuilder** para gerar o APK

## ☁️ Como é publicado

```mermaid
flowchart LR
    A[GitHub<br>branch main] -->|push| B[AWS Amplify]
    B --> C[CloudFront + HTTPS]
    D[Route 53] -->|CNAME| C
    C --> E[Navegador / PWA]
    C --> F[APK Android]
```

Cada `push` na branch `main` publica uma nova versão automaticamente.

## ✅ PWA validado

Análise do [PWABuilder](https://www.pwabuilder.com/) com **0 erros e 0 avisos**:

<img src="docs/prints/pwabuilder.png" alt="Relatório do PWABuilder sem erros" width="700">

APK servido pelo domínio próprio:

<img src="docs/prints/apk-download.png" alt="Download do joaolucas.apk pelo domínio próprio" width="700">

<img src="docs/prints/apk-historico.png" alt="Histórico de downloads mostrando o endereço do APK" width="700">

## 💻 Rodando localmente

O service worker precisa de um servidor (não funciona abrindo o arquivo direto):

```bash
git clone https://github.com/Iucasoa/natal-belinha.git
cd natal-belinha
python -m http.server 8000
```

Depois abra <http://localhost:8000>.

## 📂 Estrutura

```text
├── index.html               # página e registro do service worker
├── style.css                # visual dos painéis e botões
├── game.js                  # desenhos, sons e as três fases
├── manifest.json            # identidade do PWA
├── serviceworker.js         # cache para jogar offline
├── amplify.yml              # configuração do deploy
├── joaolucas.apk            # aplicativo Android
├── .well-known/             # assetlinks.json (liga o APK ao domínio)
├── icons/                   # ícones 192x192 e 512x512
├── screenshots/             # imagens usadas pelo manifest
└── docs/prints/             # capturas deste README
```

---

<div align="center">

Atividade da disciplina de **Sistemas Distribuídos** · UFERSA

Feito por **João Lucas** com carinho, para a Belinha ❤️

</div>
