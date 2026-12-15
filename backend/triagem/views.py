from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import CategoriaProblema
from .serializers import (
    CategoriaSerializer, DocumentoSerializer, OrgaoSerializer,
    TermoSerializer, TriagemEntradaSerializer,
)
from .services import documentos_para, triar


@api_view(["GET"])
def categorias(request):
    """Lista as categorias ativas (Etapa 1 do wizard)."""
    qs = CategoriaProblema.objects.filter(ativa=True)
    return Response(CategoriaSerializer(qs, many=True).data)


@api_view(["POST"])
def triagem(request):
    """Processa as respostas e devolve órgão, explicação, glossário e checklist."""
    entrada = TriagemEntradaSerializer(data=request.data)
    entrada.is_valid(raise_exception=True)
    dados = entrada.validated_data
    categoria = dados.pop("categoria")

    orgao, justificativa, alerta = triar(categoria, dados)
    if orgao is None:
        return Response({"detail": "Nenhum órgão cadastrado. Execute: python manage.py seed_dados"}, status=503)

    return Response({
        "categoria": CategoriaSerializer(categoria).data,
        "orgao": OrgaoSerializer(orgao).data,
        "justificativa": justificativa,
        "alerta_urgencia": alerta,
        "glossario": TermoSerializer(orgao.glossario.all(), many=True).data,
        "documentos": DocumentoSerializer(documentos_para(orgao, categoria), many=True).data,
    })
