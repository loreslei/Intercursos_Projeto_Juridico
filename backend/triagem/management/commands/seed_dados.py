"""Popula o banco com categorias, órgãos, glossário, documentos e regras realistas.

Uso: python manage.py seed_dados [--limpar]
É idempotente: pode ser executado várias vezes (usa update_or_create).
Conteúdo informativo; deve ser revisado por operadores jurídicos antes de produção.
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from triagem.models import (
    CategoriaProblema, DocumentoNecessario, OrgaoPublico, RegraTriagem, TermoGlossario,
)

CATEGORIAS = [
    ("consumo", "Compras e Serviços / Consumo", "Produto com defeito, cobrança indevida, serviço não prestado.", "shopping-cart"),
    ("familia", "Família e Pensão", "Pensão alimentícia, guarda, divórcio, visitas.", "users"),
    ("saude", "Saúde e Medicamentos", "Remédio, cirurgia, exame ou tratamento negado.", "heart-pulse"),
    ("coletivos", "Direitos Coletivos / Meio Ambiente / Idoso", "Problemas que afetam a comunidade, o ambiente, idosos ou crianças.", "leaf"),
    ("vizinhanca", "Conflitos de Vizinhança / Pequenas Dívidas", "Barulho, danos, acidentes, dívidas de pequeno valor.", "home"),
]

GLOSSARIO = {
    "Hipossuficiência": "Quando a pessoa não tem condições de pagar um advogado e as custas do processo sem prejudicar o sustento da família. É o que dá direito ao atendimento gratuito da Defensoria.",
    "Tutela de urgência": "Pedido para o juiz decidir rápido, antes do fim do processo, quando esperar pode causar um dano grave (ex.: um remédio que não pode faltar).",
    "Audiência de conciliação": "Encontro, com um conciliador, entre você e a outra parte para tentar um acordo. Se houver acordo, o caso termina ali, sem sentença.",
    "Reclamação administrativa": "Queixa feita a um órgão (como o Procon) sem precisar de processo na Justiça. É gratuita e costuma ser mais rápida.",
    "Notificação / Carta de cobrança": "Documento que avisa a outra parte do problema e dá um prazo para resolver. Serve de prova de que você tentou um acordo.",
    "Ação civil pública": "Processo proposto pelo Ministério Público (ou outras entidades) para defender direitos de muitas pessoas, como meio ambiente, idosos e consumidores.",
    "Inquérito civil": "Investigação aberta pelo Ministério Público para apurar uma denúncia antes de decidir se leva o caso à Justiça.",
    "Termo de Ajustamento de Conduta (TAC)": "Acordo em que quem causou o problema se compromete a corrigi-lo, com prazos e multa, evitando um processo longo.",
    "Pedido de pequenas causas": "Processo simples e sem custo inicial para causas de até 40 salários mínimos. Até 20 salários mínimos não é obrigatório ter advogado.",
}

ORGAOS = {
    "procon": dict(
        nome="Procon",
        o_que_faz="O Procon é o órgão de defesa do consumidor. Recebe reclamações contra lojas, bancos, operadoras e outras empresas, chama a empresa para negociar e pode aplicar multas quando há abuso.",
        como_atende="Procure o Procon da sua cidade ou use o site Consumidor.gov.br. O atendimento é gratuito.",
        site="https://www.consumidor.gov.br", telefone="151",
        glossario=["Reclamação administrativa", "Audiência de conciliação", "Notificação / Carta de cobrança"],
    ),
    "defensoria-publica": dict(
        nome="Defensoria Pública",
        o_que_faz="A Defensoria Pública oferece advogado gratuito para quem não pode pagar. Ela orienta, tenta acordos e entra com processos na Justiça em áreas como família, saúde e moradia.",
        como_atende="Vá à sede da Defensoria da sua cidade (muitas têm agendamento online ou por telefone). Leve os documentos do checklist.",
        site="https://www.anadep.org.br", telefone="129",
        glossario=["Hipossuficiência", "Tutela de urgência", "Audiência de conciliação"],
    ),
    "juizado-especial-civel": dict(
        nome="Juizado Especial Cível",
        o_que_faz="O Juizado Especial Cível (pequenas causas) resolve conflitos de menor valor de forma rápida e simples, sem custo para entrar com o processo. Até 20 salários mínimos você pode ir sem advogado.",
        como_atende="Procure o balcão do Juizado (ou Fórum) da sua cidade, ou o sistema de petição online do Tribunal de Justiça do seu estado.",
        site="https://www.cnj.jus.br", telefone="",
        glossario=["Pedido de pequenas causas", "Audiência de conciliação", "Tutela de urgência"],
    ),
    "ministerio-publico": dict(
        nome="Ministério Público",
        o_que_faz="O Ministério Público defende os interesses da sociedade: meio ambiente, idosos, crianças, saúde pública e consumidores em grupo. Recebe denúncias, investiga e pode processar quem violar direitos coletivos.",
        como_atende="Procure a Promotoria de Justiça da sua cidade ou a Ouvidoria do MP do seu estado. Denúncias podem ser feitas gratuitamente e, em geral, de forma sigilosa.",
        site="https://www.cnmp.mp.br", telefone="127",
        glossario=["Inquérito civil", "Ação civil pública", "Termo de Ajustamento de Conduta (TAC)"],
    ),
}

BASE = [("RG e CPF (ou CNH)", "Documento oficial com foto.", True),
        ("Comprovante de residência", "Conta de luz, água ou telefone recente.", True)]

# (orgao, categoria|None, nome, descricao, obrigatorio)
DOCUMENTOS_ESPECIFICOS = [
    ("procon", "consumo", "Nota fiscal, recibo ou contrato", "Prova da compra ou contratação.", True),
    ("procon", "consumo", "Protocolo de atendimento da empresa", "Número anotado nas tentativas de resolver.", False),
    ("procon", "consumo", "Prints de conversas, e-mails e anúncios", "Mostram o que foi prometido e recusado.", False),
    ("procon", "consumo", "Fotos ou vídeos do produto/serviço com problema", "", False),
    ("defensoria-publica", None, "Comprovante de renda (ou declaração de que não tem renda)", "Para comprovar que não pode pagar advogado.", True),
    ("defensoria-publica", "familia", "Certidão de nascimento dos filhos", "", True),
    ("defensoria-publica", "familia", "Certidão de casamento ou união estável", "Se houver.", False),
    ("defensoria-publica", "familia", "Dados e endereço da outra parte", "Nome completo, endereço e local de trabalho, se souber.", True),
    ("defensoria-publica", "familia", "Comprovantes de despesas dos filhos", "Escola, plano de saúde, remédios.", False),
    ("defensoria-publica", "saude", "Laudo ou relatório médico recente", "Com diagnóstico e o tratamento indicado.", True),
    ("defensoria-publica", "saude", "Receita ou pedido médico", "Com nome do remédio/exame/procedimento.", True),
    ("defensoria-publica", "saude", "Negativa por escrito (SUS ou plano)", "Ou protocolo da tentativa de conseguir.", False),
    ("juizado-especial-civel", "vizinhanca", "Provas do problema", "Fotos, vídeos, mensagens, boletim de ocorrência.", True),
    ("juizado-especial-civel", "vizinhanca", "Orçamentos ou comprovantes do prejuízo", "", False),
    ("juizado-especial-civel", "vizinhanca", "Nome completo e endereço da outra parte", "Necessário para citá-la.", True),
    ("juizado-especial-civel", "vizinhanca", "Contrato, nota promissória ou cheque", "Em caso de dívida.", False),
    ("juizado-especial-civel", "consumo", "Nota fiscal, recibo ou contrato", "", True),
    ("juizado-especial-civel", "consumo", "Prints de conversas e protocolos", "", False),
    ("juizado-especial-civel", "consumo", "Endereço e CNPJ da empresa", "", True),
    ("ministerio-publico", None, "Descrição dos fatos com datas e locais", "Quanto mais detalhes, melhor.", True),
    ("ministerio-publico", None, "Fotos, vídeos ou reportagens", "Provas do problema.", False),
    ("ministerio-publico", None, "Dados de quem causa o problema", "Empresa, órgão ou pessoa responsável.", False),
    ("ministerio-publico", "coletivos", "Lista de pessoas afetadas (se houver)", "Nomes e contatos de outros afetados.", False),
    ("ministerio-publico", "coletivos", "Protocolos de reclamações anteriores", "Prefeitura, órgão ambiental, etc.", False),
]

# (descrição, categoria, empresa, paga, risco, coletivo, orgao, prioridade, justificativa, alerta)
REGRAS = [
    ("Saúde com risco imediato, sem condições de pagar", "saude", None, False, True, None, "defensoria-publica", 100,
     "Seu caso envolve risco à saúde e você não tem como pagar um advogado. A Defensoria pode pedir ao juiz uma decisão urgente (tutela de urgência) para garantir o tratamento ou remédio.",
     "Em emergência, não espere: ligue 192 (SAMU) ou vá a uma UPA/pronto-socorro. O atendimento de urgência não depende de documentos."),
    ("Saúde com risco imediato (pode pagar)", "saude", None, True, True, None, "juizado-especial-civel", 70,
     "Como há risco imediato à saúde e você pode contratar advogado, o ideal é um advogado pedir urgência na Justiça. Se o caso for de menor valor (ex.: reembolso de plano), o Juizado Especial Cível é uma via rápida.",
     "Em emergência, ligue 192 (SAMU) ou vá a uma UPA/pronto-socorro."),
    ("Saúde que afeta várias pessoas", "saude", None, None, None, True, "ministerio-publico", 80,
     "Quando a falta de remédio, vaga ou atendimento atinge muita gente, o Ministério Público pode cobrar o poder público para resolver o problema para todos.", ""),
    ("Saúde individual sem condições de pagar", "saude", None, False, False, False, "defensoria-publica", 60,
     "Para conseguir remédio, exame ou cirurgia negados quando você não pode pagar advogado, a Defensoria é o caminho gratuito. Ela primeiro tenta resolver por acordo e, se preciso, entra na Justiça.", ""),
    ("Saúde individual, pode pagar", "saude", None, True, None, None, "juizado-especial-civel", 40,
     "Para questões como reembolso ou negativa de plano de saúde de menor valor, o Juizado Especial Cível é rápido e sem custo inicial. Casos complexos podem exigir advogado particular.", ""),
    ("Família sem condições de pagar", "familia", None, False, None, None, "defensoria-publica", 100,
     "Casos de pensão, guarda, divórcio e visitas exigem um processo na Justiça de Família. A Defensoria oferece advogado gratuito para quem não pode pagar.", ""),
    ("Família, pode pagar advogado", "familia", None, True, None, None, "defensoria-publica", 50,
     "Casos de família não são atendidos pelo Juizado Especial Cível. Você pode contratar advogado particular ou procurar a Defensoria, que também orienta e tenta acordos antes do processo.", ""),
    ("Direitos coletivos (grupo ou comunidade)", "coletivos", None, None, None, True, "ministerio-publico", 100,
     "Seu problema atinge várias pessoas ou o interesse público (meio ambiente, idosos, crianças). Esse é o papel do Ministério Público, que pode investigar e processar em nome da coletividade.", ""),
    ("Direitos coletivos / idoso, caso individual", "coletivos", None, None, None, None, "ministerio-publico", 60,
     "Violações de direitos de idosos, crianças e do meio ambiente podem ser denunciadas ao Ministério Público, que fiscaliza e atua para proteger essas pessoas e bens.", ""),
    ("Direitos coletivos individual, sem condições de pagar", "coletivos", None, False, None, False, "defensoria-publica", 70,
     "Seu caso afeta principalmente você e você não pode pagar advogado. A Defensoria pode defender seu direito individual, inclusive de idosos, gratuitamente.", ""),
    ("Consumo coletivo contra empresa", "consumo", True, None, None, True, "ministerio-publico", 90,
     "Quando uma empresa prejudica muitos consumidores ao mesmo tempo, o Ministério Público pode atuar com ação coletiva. O Procon também pode ser acionado em paralelo.", ""),
    ("Consumo contra empresa", "consumo", True, None, None, None, "procon", 80,
     "Quando o problema é com uma loja ou empresa, o Procon costuma ser o caminho mais rápido e gratuito: ele chama a empresa para resolver e pode multá-la se houver abuso.", ""),
    ("Consumo sem abuso de empresa", "consumo", False, None, None, None, "juizado-especial-civel", 50,
     "Se o problema não é um abuso de empresa (por exemplo, conflito com outra pessoa), o Juizado Especial Cível resolve causas de menor valor de forma simples e sem custo inicial.", ""),
    ("Vizinhança e pequenas dívidas", "vizinhanca", None, None, None, None, "juizado-especial-civel", 60,
     "Conflitos com vizinhos, pequenos danos e dívidas de menor valor são o foco do Juizado Especial Cível: processo simples, sem custo inicial e, até 20 salários mínimos, sem precisar de advogado.", ""),
    ("Vizinhança sem condições de pagar e valor alto", "vizinhanca", None, False, None, True, "ministerio-publico", 65,
     "Quando o conflito atinge a comunidade (ex.: poluição sonora constante, risco coletivo), o Ministério Público pode investigar e agir em nome de todos.", ""),
    ("Regra geral (fallback)", None, None, None, None, None, "defensoria-publica", 1,
     "Não identificamos um encaminhamento específico. A Defensoria Pública orienta gratuitamente e indica o caminho certo.", ""),
]


class Command(BaseCommand):
    help = "Popula o banco com dados realistas de triagem jurídica brasileira."

    def add_arguments(self, parser):
        parser.add_argument("--limpar", action="store_true", help="Apaga os dados de triagem antes de popular.")

    @transaction.atomic
    def handle(self, *args, **opts):
        if opts["limpar"]:
            for m in (RegraTriagem, DocumentoNecessario, OrgaoPublico, CategoriaProblema, TermoGlossario):
                m.objects.all().delete()

        termos = {}
        for nome, definicao in GLOSSARIO.items():
            termos[nome], _ = TermoGlossario.objects.update_or_create(termo=nome, defaults={"definicao": definicao})

        cats = {}
        for i, (slug, nome, desc, icone) in enumerate(CATEGORIAS):
            cats[slug], _ = CategoriaProblema.objects.update_or_create(
                slug=slug, defaults={"nome": nome, "descricao": desc, "icone": icone, "ordem": i, "ativa": True})

        orgaos = {}
        for slug, d in ORGAOS.items():
            o, _ = OrgaoPublico.objects.update_or_create(slug=slug, defaults={
                "nome": d["nome"], "o_que_faz": d["o_que_faz"], "como_atende": d["como_atende"],
                "site": d["site"], "telefone": d["telefone"]})
            o.glossario.set([termos[t] for t in d["glossario"]])
            orgaos[slug] = o

        # Documentos: recria para manter idempotência.
        DocumentoNecessario.objects.all().delete()
        for o in orgaos.values():
            for i, (nome, desc, obrig) in enumerate(BASE):
                DocumentoNecessario.objects.create(orgao=o, nome=nome, descricao=desc, obrigatorio=obrig, ordem=i)
        for i, (org, cat, nome, desc, obrig) in enumerate(DOCUMENTOS_ESPECIFICOS, start=10):
            DocumentoNecessario.objects.create(
                orgao=orgaos[org], categoria=cats.get(cat), nome=nome, descricao=desc, obrigatorio=obrig, ordem=i)

        RegraTriagem.objects.all().delete()
        for (desc, cat, emp, pag, risco, col, org, prio, just, alerta) in REGRAS:
            RegraTriagem.objects.create(
                descricao=desc, categoria=cats.get(cat), envolve_empresa=emp, pode_pagar_advogado=pag,
                risco_imediato=risco, afeta_coletivo=col, orgao=orgaos[org], prioridade=prio,
                justificativa=just, alerta_urgencia=alerta)

        self.stdout.write(self.style.SUCCESS(
            f"Seed concluído: {len(cats)} categorias, {len(orgaos)} órgãos, {len(termos)} termos, "
            f"{DocumentoNecessario.objects.count()} documentos, {RegraTriagem.objects.count()} regras."))
