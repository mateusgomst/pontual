import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClockService } from '../../core/clock.service';
import { IsoDate } from '../../core/domain/models';
import { fullDate } from '../../shared/format';
import { Icon } from '../../shared/icon';

/**
 * Data da pesquisa. Ao revisar o conteúdo, atualize esta data e `docs/pesquisa-horas-extras.md`,
 * que lista cada afirmação com o dispositivo e o link de origem.
 */
export const RESEARCHED_AT: IsoDate = '2026-12-17';

const LINKS = {
  cf: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm',
  ec141:
    'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm',
  clt: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm',
  tst: 'https://www.tst.jus.br/livro-de-sumulas-ojs-e-pns',
  p671: 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/portarias-consolidadas',
  senado:
    'https://www12.senado.leg.br/noticias/materias/2026/10/14/senado-aprova-fim-da-escala-6x1-1',
} as const;
type Src = keyof typeof LINKS;

interface Ref {
  src: Src;
  label: string;
}

interface Rule {
  lead: string;
  text: string;
  refs: Ref[];
}

interface Topic {
  id: string;
  title: string;
  intro?: string;
  rules: Rule[];
  /** Como o Pontual lida com o tema, quando há diferença que importa. */
  app?: string;
}

const SOURCES: { src: Src; name: string; detail: string }[] = [
  {
    src: 'cf',
    name: 'Constituição Federal',
    detail: 'Art. 7º, incisos XIII, XV e XVI. Texto compilado no Planalto.',
  },
  {
    src: 'ec141',
    name: 'Emenda Constitucional nº 141/2026',
    detail:
      'Redução da jornada e fim da escala 6x1. Publicada no DOU de 16/10/2026.',
  },
  {
    src: 'clt',
    name: 'CLT (Decreto-Lei nº 5.452/1943)',
    detail:
      'Arts. 58 a 74. Texto compilado no Planalto, com a Reforma de 2017.',
  },
  {
    src: 'tst',
    name: 'Súmulas do TST',
    detail: 'Livro de Súmulas, OJs e PNs, versão em PDF de 26/09/2025.',
  },
  {
    src: 'p671',
    name: 'Portaria MTP nº 671/2021',
    detail:
      'Registro eletrônico de ponto (arts. 73 a 84). Versão compilada no gov.br.',
  },
  {
    src: 'senado',
    name: 'Senado Notícias, 14/10/2026',
    detail: 'Aprovação da PEC 221/2019 no Senado, 75 votos a 1.',
  },
];

const TOPICS: Topic[] = [
  {
    id: 'jornada',
    title: 'Jornada normal',
    rules: [
      {
        lead: 'Até 8 horas por dia.',
        text: 'A Constituição, com a redação da EC 141/2026, fixa 8 horas diárias e 40 semanais, com transição pela fase de 42 horas (veja a tabela acima).',
        refs: [
          { src: 'cf', label: 'CF, art. 7º, XIII' },
          { src: 'clt', label: 'CLT, art. 58' },
        ],
      },
      {
        lead: 'Pequenas variações não contam.',
        text: 'Até 5 minutos de diferença em cada marcação, com limite de 10 minutos no dia, não são descontados nem viram hora extra.',
        refs: [{ src: 'clt', label: 'CLT, art. 58, § 1º' }],
      },
      {
        lead: 'O trajeto não é jornada.',
        text: 'O tempo de casa até o posto de trabalho não entra na jornada, mesmo com transporte da empresa.',
        refs: [{ src: 'clt', label: 'CLT, art. 58, § 2º' }],
      },
      {
        lead: 'Dois dias de descanso por semana.',
        text: 'Um deles de preferência no domingo. Vale desde dezembro de 2026, dois meses após a publicação da emenda.',
        refs: [
          { src: 'cf', label: 'CF, art. 7º, XV' },
          { src: 'ec141', label: 'EC 141, art. 10, I' },
        ],
      },
    ],
    app: 'A tolerância do Pontual (±10 min) vale sobre o total do dia, regra herdada da calcponto. A CLT conta 5 minutos por marcação, até 10 no dia. Use o app para planejar; o que vale é o ponto oficial.',
  },
  {
    id: 'horas-extras',
    title: 'Horas extras',
    rules: [
      {
        lead: 'No máximo 2 horas extras por dia.',
        text: 'Precisam de acordo individual, acordo coletivo ou convenção coletiva.',
        refs: [{ src: 'clt', label: 'CLT, art. 59' }],
      },
      {
        lead: 'Pagas com pelo menos 50% a mais.',
        text: 'O adicional mínimo é garantido pela Constituição e repetido na CLT. Convenção coletiva pode prever mais.',
        refs: [
          { src: 'cf', label: 'CF, art. 7º, XVI' },
          { src: 'clt', label: 'CLT, art. 59, § 1º' },
        ],
      },
      {
        lead: 'Passou do limite, paga tudo.',
        text: 'O teto de 2 horas não livra o empregador de pagar todas as horas trabalhadas.',
        refs: [{ src: 'tst', label: 'TST, Súmula 376, I' }],
      },
      {
        lead: 'Calculadas sobre o salário completo.',
        text: 'A hora extra parte da hora normal com todas as parcelas salariais, mais o adicional.',
        refs: [{ src: 'tst', label: 'TST, Súmula 264' }],
      },
      {
        lead: 'Habituais refletem em outras verbas.',
        text: 'Horas extras frequentes entram no cálculo do descanso semanal remunerado e de outras verbas.',
        refs: [
          { src: 'tst', label: 'TST, Súmula 172' },
          { src: 'tst', label: 'TST, Súmula 376, II' },
        ],
      },
      {
        lead: 'Cortar horas extras habituais gera indenização.',
        text: 'Se foram feitas por pelo menos 1 ano, o empregador paga 1 mês das horas cortadas para cada ano trabalhado com extras, pela média dos últimos 12 meses.',
        refs: [{ src: 'tst', label: 'TST, Súmula 291' }],
      },
      {
        lead: 'Emergência é exceção.',
        text: 'Em força maior ou serviço inadiável, a jornada pode passar do limite sem acordo prévio. No serviço inadiável, o teto é 12 horas no dia.',
        refs: [{ src: 'clt', label: 'CLT, art. 61' }],
      },
    ],
  },
  {
    id: 'banco-de-horas',
    title: 'Banco de horas e compensação',
    intro:
      'Compensar é trabalhar a mais num dia e a menos em outro, sem receber como extra. O prazo para zerar depende de como o acordo foi feito.',
    rules: [
      {
        lead: 'Acordo tácito ou escrito: no mesmo mês.',
        text: 'O acordo individual vale mesmo sem nada escrito, desde que a compensação aconteça dentro do mesmo mês.',
        refs: [{ src: 'clt', label: 'CLT, art. 59, § 6º' }],
      },
      {
        lead: 'Acordo individual escrito: até 6 meses.',
        text: 'O banco de horas pode ser combinado direto com o empregado, por escrito.',
        refs: [{ src: 'clt', label: 'CLT, art. 59, § 5º' }],
      },
      {
        lead: 'Acordo ou convenção coletiva: até 1 ano.',
        text: 'Sem passar de 10 horas trabalhadas por dia.',
        refs: [{ src: 'clt', label: 'CLT, art. 59, § 2º' }],
      },
      {
        lead: 'Saída da empresa: saldo positivo é pago.',
        text: 'Na rescisão, as horas não compensadas são pagas como extras, pelo salário da data da rescisão.',
        refs: [{ src: 'clt', label: 'CLT, art. 59, § 3º' }],
      },
      {
        lead: 'Erro formal no acordo gera só o adicional.',
        text: 'Se o acordo não cumpriu as exigências da lei mas a jornada semanal máxima foi respeitada, as horas não são pagas de novo: é devido apenas o adicional. Horas extras habituais não anulam o acordo nem o banco.',
        refs: [{ src: 'clt', label: 'CLT, art. 59-B' }],
      },
      {
        lead: 'A súmula do TST é anterior à Reforma.',
        text: 'A Súmula 85 ainda diz que o banco de horas só pode ser criado por negociação coletiva e que horas extras habituais descaracterizam a compensação. Esses itens são anteriores à Lei 13.467/2017, que passou a permitir o banco por acordo individual escrito (art. 59, § 5º) e incluiu o art. 59-B.',
        refs: [
          { src: 'tst', label: 'TST, Súmula 85, IV e V' },
          { src: 'clt', label: 'CLT, art. 59, § 5º' },
        ],
      },
    ],
    app: 'O Pontual soma o saldo de todos os dias fechados e não zera o banco sozinho. Confira no seu acordo qual é o prazo de compensação (mês, 6 meses ou 1 ano).',
  },
  {
    id: 'descansos',
    title: 'Descansos e trabalho noturno',
    rules: [
      {
        lead: '11 horas entre uma jornada e outra.',
        text: 'É o descanso mínimo entre o fim de um dia de trabalho e o começo do próximo.',
        refs: [{ src: 'clt', label: 'CLT, art. 66' }],
      },
      {
        lead: 'Almoço de 1 a 2 horas acima de 6 horas.',
        text: 'Jornada entre 4 e 6 horas tem pausa de 15 minutos. Sem o intervalo, ou com ele reduzido, o empregador paga o tempo suprimido com 50% a mais, como indenização.',
        refs: [{ src: 'clt', label: 'CLT, art. 71' }],
      },
      {
        lead: 'Noturno: 20% a mais e hora menor.',
        text: 'Das 22h às 5h, o adicional é de pelo menos 20% e cada hora conta como 52 minutos e 30 segundos.',
        refs: [{ src: 'clt', label: 'CLT, art. 73' }],
      },
    ],
  },
  {
    id: 'excecoes',
    title: 'Quem fica fora do controle de jornada',
    intro:
      'Nesses casos não há hora extra nem banco de horas pela regra geral.',
    rules: [
      {
        lead: 'Diploma e salário alto, desde a EC 141.',
        text: 'As regras de duração e controle da jornada não se aplicam a quem tem diploma de nível superior e ganha 2,5 vezes o teto dos benefícios do INSS (RGPS) ou mais, salvo se o empregador ou a convenção coletiva decidirem aplicar.',
        refs: [{ src: 'ec141', label: 'EC 141, art. 8º' }],
      },
      {
        lead: 'Teletrabalho por produção ou tarefa.',
        text: 'Teletrabalho por jornada continua com controle de horário.',
        refs: [{ src: 'clt', label: 'CLT, art. 62, III' }],
      },
      {
        lead: 'Cargo de gestão.',
        text: 'Gerentes, diretores e chefes, desde que o salário com a gratificação seja pelo menos 40% maior que o salário efetivo.',
        refs: [{ src: 'clt', label: 'CLT, art. 62, II' }],
      },
      {
        lead: 'Trabalho externo sem horário fixo.',
        text: 'Quando a atividade é incompatível com controle de horário e isso consta na carteira.',
        refs: [{ src: 'clt', label: 'CLT, art. 62, I' }],
      },
    ],
  },
  {
    id: 'ponto',
    title: 'Registro de ponto',
    rules: [
      {
        lead: 'Obrigatório acima de 20 trabalhadores.',
        text: 'O registro de entrada e saída pode ser manual, mecânico ou eletrônico. Por acordo, a empresa pode adotar o ponto por exceção, em que só se marca o que foge da jornada.',
        refs: [{ src: 'clt', label: 'CLT, art. 74, §§ 2º e 4º' }],
      },
      {
        lead: 'O sistema não pode bloquear nem preencher sozinho.',
        text: 'É proibido restringir o horário de marcação, marcar automaticamente pelo horário contratual, exigir autorização prévia para marcar hora extra e permitir alterar o que o empregado registrou.',
        refs: [{ src: 'p671', label: 'Portaria 671, art. 74' }],
      },
      {
        lead: 'Você tem direito ao comprovante e ao espelho.',
        text: 'No ponto eletrônico, o comprovante de cada marcação fica disponível logo após o registro, e os das últimas 48 horas podem ser baixados. O espelho de ponto deve ser acessível pelo menos uma vez por mês.',
        refs: [{ src: 'p671', label: 'Portaria 671, arts. 79, 80 e 84' }],
      },
      {
        lead: 'Ponto “britânico” não vale como prova.',
        text: 'Cartões com horários sempre iguais são inválidos como prova da jornada.',
        refs: [{ src: 'tst', label: 'TST, Súmula 338, III' }],
      },
    ],
    app: 'O Pontual é uma calculadora pessoal e não substitui o registro oficial do empregador.',
  },
];

interface Phase {
  from: string;
  limit: string;
  note: string;
  /** Início da fase (inclusive), para destacar a vigente. */
  start: IsoDate | null;
}

/** EC 141/2026, art. 6º: 42h dois meses após a publicação (16/10/2026) e 40h um ano depois. */
const PHASES: Phase[] = [
  {
    from: 'Até 15/12/2026',
    limit: '44h',
    note: 'Regra anterior da Constituição.',
    start: null,
  },
  {
    from: 'A partir de 16/12/2026',
    limit: '42h',
    note: 'Dois meses após a publicação da EC 141.',
    start: '2026-12-16',
  },
  {
    from: 'A partir de 16/12/2027',
    limit: '40h',
    note: 'Um ano depois da fase de 42h.',
    start: '2027-12-16',
  },
];

@Component({
  selector: 'app-law-page',
  imports: [Icon, NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
  templateUrl: './law-page.html',
})
export default class LawPage {
  private readonly doc = inject(DOCUMENT);
  private readonly clock = inject(ClockService);

  protected readonly researchedIso = RESEARCHED_AT;
  protected readonly researchedAt = fullDate(RESEARCHED_AT);
  protected readonly url = LINKS;
  protected readonly topics = TOPICS;
  protected readonly sources = SOURCES;
  protected readonly phases = PHASES;

  /** Índice da fase vigente hoje (datas ISO comparam como texto). */
  protected readonly current = computed(() => {
    const t = this.clock.today();
    return PHASES.reduce((cur, p, i) => (p.start && p.start <= t ? i : cur), 0);
  });

  protected href(src: Src): string {
    return LINKS[src];
  }

  protected domain(url: string): string {
    return new URL(url).hostname.replace(/^www\d*\./, '');
  }

  /** O app rola dentro do `<main>`, e o rolamento de âncora do router só move a janela. */
  protected jump(ev: Event, id: string): void {
    const el = this.doc.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    const reduce =
      this.doc.documentElement.hasAttribute('data-reduce-motion') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  }
}
