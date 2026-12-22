[← Voltar à página principal](README.pt.md)

# Aqua Medic

Aqua Medic com ha-reef-card em ação:

[![Assistir ao vídeo](https://img.youtube.com/vi/9Gh4YE6Ck9g/0.jpg)](https://www.youtube.com/watch?v=9Gh4YE6Ck9g)

Vistas das bombas do [ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component):

| Dispositivo                                 | Vista do cartão           |
| ------------------------------------------- | ------------------------- |
| EcoDrift / SmartDrift (bomba de circulação) | `aquamedic-smartdrift`    |
| DC Runner (bomba de retorno)                | `aquamedic-dcrunner`      |
| DC Runner (bomba do escumador)              | `aquamedic-dcskimmer`     |
| Reefdoser EVO 1 (bomba dosadora)            | `aquamedic-reefdoserevo1` |
| Reefdoser EVO 3 (bomba doseadora)           | `aquamedic-reefdoserevo3` |
| Reefdoser EVO 5 (bomba doseadora)           | `aquamedic-reefdoserevo5` |

<p align="center">
<img src="../img/aquamedic/smartdrift.png" width="30%"/>
<img src="../img/aquamedic/dcrunner.png" width="30%"/>
<img src="../img/aquamedic/dcskimmer.png" width="30%"/>
</p>

A bomba de retorno e a bomba do escumador são o mesmo hardware: o cartão
mostra um seletor de função até a seleção **Função da bomba** da integração
estar definida, e depois muda sozinho para a vista correspondente.

<img src="../img/aquamedic/role_picker.png"/>

## O que a vista mostra

O cartão está dividido em 4 zonas:

1. Faixa superior
2. Falhas
3. Velocidade
4. Programa por intervalos

<img src="../img/aquamedic/aquamedic_zones.png"/>

## Faixa superior

<img src="../img/aquamedic/zone_1.png"/>

Ligar, pausa de alimentação, temporizador e controlo
0-10V, cada um alternável com um clique; a roda dentada abre as definições
(todas as entidades da bomba, a sua função e os seus sensores de falha).
Uma SmartDrift acrescenta o interruptor impulso / maré e o seu modo de
onda (clique: mais informações).

## Falhas

<img src="../img/aquamedic/zone_2.png"/>

Uma linha a piscar indica as falhas que a bomba assinala
(funcionamento a seco, rotor bloqueado, sobreaquecimento…). Nada é
desenhado enquanto a bomba está saudável.

## Velocidade

<img src="../img/aquamedic/zone_3.png"/>

Um anel sobre a imagem e um cursor por baixo (velocidade
do motor numa DC Runner, caudal numa SmartDrift, que recebe também um
cursor de frequência de onda). Numa SmartDrift o anel está ajustado à
tampa frontal da bomba, com o valor no centro. Ambos desaparecem enquanto
a bomba é controlada pela sua entrada 0-10V, pois a integração bloqueia
então a velocidade. Ao largar, o cursor mantém o novo valor até a bomba o
confirmar.

## Programa por intervalos

<img src="../img/aquamedic/zone_4.png"/>

O dia das 00:00 às 24:00, um bloco por
intervalo — a sua altura é a velocidade programada, uma pausa de
alimentação é tracejada em toda a altura, uma paragem é uma barra fina
sobre a linha de base. Um cursor vermelho marca a hora atual. O gráfico
fica esbatido enquanto o temporizador está desligado, porque a bomba
ignora então o programa.

## Animações

A imagem mostra o que a bomba está a fazer:

- **SmartDrift / EcoDrift**: quatro jatos ondulados abrem-se em leque a
  partir da frente da bomba. Incham ao ritmo da frequência de onda, e
  mantêm-se estáveis no modo de caudal constante.
- **DC Runner**: a água é aspirada pela entrada e empurrada para cima pela
  saída.
- **DC Skimmer**: a imagem com espuma enquanto a bomba funciona, a de
  repouso quando está desligada ou retida pela pausa de alimentação; faixas
  sobem na câmara de reação, mais depressa com a velocidade do motor, e
  bolhas rebentam no copo de recolha. Não há estado de «copo cheio»: o
  firmware Aqua Medic não o deteta.

A água desloca-se mais depressa quanto maior é a velocidade. Nada é
desenhado enquanto a bomba está desligada, retida pela pausa de alimentação,
ou a 0 %.

## Editar o programa

<img src="../img/aquamedic/schedule_editor.png"/>

Clique no gráfico (ou mantenha premido o ícone do temporizador) para abrir o
editor: uma linha por intervalo com o seu início, fim, modo e valor
(velocidade em %, ou minutos para uma pausa de alimentação), mais frequência
e maré numa SmartDrift. Os intervalos podem ser adicionados e removidos.
**Guardar** reescreve todo o programa da bomba através do serviço
`aquamedic.set_schedule`; **Cancelar** não altera nada.

O editor aplica o que a bomba aceita: os intervalos não se podem sobrepor
nem atravessar a meia-noite (escreva uma janela noturna como dois
intervalos), um intervalo de uma DC Runner funciona a 30 % ou mais, uma
pausa de alimentação dura de 1 a 60 minutos, e uma bomba contém 48
intervalos.

> [!NOTE]
> O programa precisa do ha-aquamedic-component com o sensor `schedule`. Com
> uma versão mais antiga, o gráfico simplesmente não é desenhado.

> [!NOTE]
> Uma DC Runner com o firmware antigo (velocidade chamada `flow`, sem
> temporizador) usa as mesmas vistas: os elementos que lhe faltam são
> ocultados.

## Reefdoser EVO 1 / EVO 3 / EVO 5

Os Reefdoser EVO com ha-reef-card em ação:

[![Assistir ao vídeo](https://img.youtube.com/vi/NVk8CmkF0Xc/0.jpg)](https://www.youtube.com/watch?v=NVk8CmkF0Xc)

<p align="center">
<img src="../img/aquamedic/reefdoser_evo5.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo3.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo1.png" width="32%"/>
</p>

As bombas doseadoras são desenhadas como uma [ReefDose](reefdose.pt.md): um
frasco por cabeça, ligado por um tubo da cor da cabeça aos seus conectores, e
à direita as doses que ainda faltam hoje.

> [!IMPORTANT]
> A bomba não sabe o que dosa nem conta doses. O suplemento, o frasco e o
> stock de cada cabeça são mantidos pelo ha-aquamedic-component (versão com o
> catálogo de suplementos): a cada minuto retira de cada frasco o que a tabela
> de doses previu. Os suplementos vêm do mesmo catálogo que para a ReefDose,
> por isso os frascos aparecem sem a integração redsea.

- **Círculo em cada rotor**: volume dosado hoje sobre o volume do dia, e
  doses dadas sobre as doses do dia (previsto, não medido). Cinzento quando o
  programa do canal ou a bomba está desligado. Clique: configuração da cabeça;
  toque longo: programa do canal ligado/desligado.
- **Mão ao lado do círculo**: dosagem manual do canal. Clique: uma
  janela com o interruptor; toque longo: alternância direta. Pisca enquanto a
  bomba funciona; desligue-o no fim.
- **Frasco**: clique no frasco vazio para escolher o suplemento no catálogo e
  depois o tamanho; clique num frasco para definir o nível ou retirar o
  suplemento. A barra ao longo do frasco é o nível, com os dias restantes; o
  frasco avisa quando descem abaixo do **Alerta de stock** da bomba
  (engrenagem).
- **Fila**: as doses do dia ainda por vir, nas cores das cabeças.

<img src="../img/aquamedic/reefdoser_head_configuration.png" width="60%"/>

A configuração da cabeça reúne o interruptor do programa e o intervalo do
canal (dias saltados entre dois dias de dosagem), a dosagem manual, a
calibração (a EVO calibra um canal de cada vez: canal, quantidade, interruptor
de calibração, tempo medido) e a **tabela de doses**: até 24 doses, cada uma
com uma hora e um número inteiro de mL. **Guardar** reescreve a tabela do
canal através de `aquamedic.set_doser_schedule`.

> [!NOTE]
> Com um intervalo, a bomba dosa um dia em cada intervalo + 1, nos dias que
> escolhe: o volume retirado do frasco é repartido por todos os dias.

### Dosagem assistida

Como uma cabeça da ReefDose, um canal pode propor a sua dose diária a partir
dos resultados dos seus testes ([ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component)):
escolha **Dosagem assistida** na regulação da dose da configuração da
cabeça e abra depois **Dosagem assistida**. A janela, as definições e o
histórico dos testes são os da [ReefDose](reefdose.pt.md#regulação-da-dosagem).
Um teste registado no aquário ReefTank da bomba chega de imediato ao canal. Uma
dose aplicada reajusta a tabela de doses às mesmas horas, em mL inteiros.

Do teste de água à bomba: o KH por titulação, o iodo com uma carta de cores e depois com o [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), que lê o frasco no lugar do olho e envia o valor (valores de exemplo):

<img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosagem assistida numa ReefDose, num Reefdoser EVO e numa bomba Chihiros"/>

## Disposição

Cada vista tem a sua própria caixa e a sua própria colocação, nas constantes
`PICTURE` e `LAYOUT` do seu mapping (`dcrunner.mapping.ts`,
`dcskimmer.mapping.ts`, `smartdrift.mapping.ts`): onde fica a imagem, o
centro de cada ícone, o centro e o tamanho do anel de velocidade. Os pontos
desenhados sobre a imagem são dados em percentagens da imagem, pelo que
movê-la ou redimensioná-la os move com ela. Como qualquer elemento, também
podem ser substituídos a partir da configuração do cartão.

---

[← Voltar à página principal](README.pt.md)
