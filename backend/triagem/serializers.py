from rest_framework import serializers

from .models import CategoriaProblema, DocumentoNecessario, OrgaoPublico, TermoGlossario


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CategoriaProblema
        fields = ("slug", "nome", "descricao", "icone")


class TriagemEntradaSerializer(serializers.Serializer):
    """Valida as respostas do questionário."""

    categoria = serializers.SlugRelatedField(
        slug_field="slug", queryset=CategoriaProblema.objects.filter(ativa=True)
    )
    envolve_empresa = serializers.BooleanField()
    pode_pagar_advogado = serializers.BooleanField()
    risco_imediato = serializers.BooleanField()
    afeta_coletivo = serializers.BooleanField()


class TermoSerializer(serializers.ModelSerializer):
    class Meta:
        model = TermoGlossario
        fields = ("termo", "definicao")


class DocumentoSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentoNecessario
        fields = ("id", "nome", "descricao", "obrigatorio")


class OrgaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrgaoPublico
        fields = ("slug", "nome", "o_que_faz", "como_atende", "site", "telefone")
