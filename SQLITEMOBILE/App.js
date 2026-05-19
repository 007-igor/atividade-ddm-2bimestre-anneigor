import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  FlatList, Alert, Modal, ActivityIndicator, SafeAreaView, KeyboardAvoidingView, Platform
} from 'react-native';
import {
  Banco, createTable, insertUsuario, selectUsuarios,
  deleteUsuario, updateUsuario
} from './Banco/Config';
import { useEffect, useState } from 'react';

export default function App() {
  const [db, setDb] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [activeTab, setActiveTab] = useState('lista'); // 'lista' | 'cadastro'

  // ─── Inicialização ───────────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      setLoading(true);
      const database = await Banco();
      await createTable(database);
      setDb(database);
      await carregarUsuarios(database);
      setLoading(false);
    }
    init();
  }, []);

  // ─── Carregar lista ──────────────────────────────────────────────────────────
  async function carregarUsuarios(database = db) {
    const resultado = await selectUsuarios(database);
    setUsuarios(resultado || []);
  }

  // ─── Inserir ─────────────────────────────────────────────────────────────────
  async function handleInserir() {
    if (!nome.trim() || !email.trim()) {
      Alert.alert('Atenção', 'Preencha nome e e-mail.');
      return;
    }
    setLoading(true);
    await insertUsuario(db, nome.trim(), email.trim());
    setNome('');
    setEmail('');
    await carregarUsuarios();
    setLoading(false);
    setActiveTab('lista');
  }

  // ─── Excluir ─────────────────────────────────────────────────────────────────
  function handleExcluir(usuario) {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja excluir "${usuario.NOME_US}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir', style: 'destructive',
          onPress: async () => {
            setLoading(true);
            await deleteUsuario(db, usuario.ID_US);
            await carregarUsuarios();
            setLoading(false);
          }
        }
      ]
    );
  }

  // ─── Abrir modal edição ───────────────────────────────────────────────────────
  function handleEditar(usuario) {
    setUsuarioEditando(usuario);
    setNomeEdit(usuario.NOME_US);
    setEmailEdit(usuario.EMAIL_US);
    setModalVisible(true);
  }

  // ─── Salvar edição ────────────────────────────────────────────────────────────
  async function handleSalvarEdicao() {
    if (!nomeEdit.trim() || !emailEdit.trim()) {
      Alert.alert('Atenção', 'Preencha nome e e-mail.');
      return;
    }
    setLoading(true);
    await updateUsuario(db, usuarioEditando.ID_US, nomeEdit.trim(), emailEdit.trim());
    setModalVisible(false);
    setUsuarioEditando(null);
    await carregarUsuarios();
    setLoading(false);
  }

  // ─── Filtro de busca ─────────────────────────────────────────────────────────
  const usuariosFiltrados = usuarios.filter(u =>
    u.NOME_US?.toLowerCase().includes(busca.toLowerCase()) ||
    u.EMAIL_US?.toLowerCase().includes(busca.toLowerCase())
  );

  // ─── Componente de card ───────────────────────────────────────────────────────
  const CardUsuario = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardAvatar}>
        <Text style={styles.cardAvatarText}>
          {item.NOME_US?.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardNome} numberOfLines={1}>{item.NOME_US}</Text>
        <Text style={styles.cardEmail} numberOfLines={1}>{item.EMAIL_US}</Text>
        <Text style={styles.cardId}>ID #{item.ID_US}</Text>
      </View>
      <View style={styles.cardAcoes}>
        <TouchableOpacity style={styles.btnEditar} onPress={() => handleEditar(item)}>
          <Text style={styles.btnEditarText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnExcluir} onPress={() => handleExcluir(item)}>
          <Text style={styles.btnExcluirText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👤 CRUD Usuários</Text>
        <Text style={styles.headerSub}>SQLite · Expo</Text>
      </View>

      {/* Abas */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'lista' && styles.tabActive]}
          onPress={() => setActiveTab('lista')}
        >
          <Text style={[styles.tabText, activeTab === 'lista' && styles.tabTextActive]}>
            📋 Lista ({usuarios.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cadastro' && styles.tabActive]}
          onPress={() => setActiveTab('cadastro')}
        >
          <Text style={[styles.tabText, activeTab === 'cadastro' && styles.tabTextActive]}>
            ➕ Novo
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loading overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      )}

      {/* Aba: Lista */}
      {activeTab === 'lista' && (
        <View style={styles.tabContent}>
          {/* Busca */}
          <View style={styles.buscaContainer}>
            <Text style={styles.buscaIcon}>🔍</Text>
            <TextInput
              style={styles.buscaInput}
              placeholder="Buscar por nome ou e-mail..."
              placeholderTextColor="#aaa"
              value={busca}
              onChangeText={setBusca}
            />
            {busca.length > 0 && (
              <TouchableOpacity onPress={() => setBusca('')}>
                <Text style={styles.buscaLimpar}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {usuariosFiltrados.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>
                {busca ? 'Nenhum resultado encontrado.' : 'Nenhum usuário cadastrado.\nClique em "Novo" para adicionar.'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={usuariosFiltrados}
              keyExtractor={item => String(item.ID_US)}
              renderItem={({ item }) => <CardUsuario item={item} />}
              contentContainerStyle={styles.lista}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      )}

      {/* Aba: Cadastro */}
      {activeTab === 'cadastro' && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.tabContent}
        >
          <View style={styles.form}>
            <Text style={styles.formTitle}>Novo Usuário</Text>

            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: João da Silva"
              placeholderTextColor="#aaa"
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
            />

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: joao@email.com"
              placeholderTextColor="#aaa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TouchableOpacity style={styles.btnSalvar} onPress={handleInserir}>
              <Text style={styles.btnSalvarText}>💾 Salvar Usuário</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnCancelar} onPress={() => { setNome(''); setEmail(''); setActiveTab('lista'); }}>
              <Text style={styles.btnCancelarText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* Modal de Edição */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitulo}>✏️ Editar Usuário</Text>
              {usuarioEditando && (
                <Text style={styles.modalSubtitulo}>ID #{usuarioEditando.ID_US}</Text>
              )}

              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                value={nomeEdit}
                onChangeText={setNomeEdit}
                autoCapitalize="words"
              />

              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={emailEdit}
                onChangeText={setEmailEdit}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <TouchableOpacity style={styles.btnSalvar} onPress={handleSalvarEdicao}>
                <Text style={styles.btnSalvarText}>✅ Salvar Alterações</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const ROXO = '#6C63FF';
const ROXO_DARK = '#5046e5';
const VERMELHO = '#FF4757';
const VERDE = '#2ed573';
const BG = '#0f0f1a';
const CARD_BG = '#1a1a2e';
const BORDA = '#2a2a45';
const TEXT = '#e8e8f0';
const TEXT_MUTED = '#888';

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG,
  },

  // Header
  header: {
    backgroundColor: ROXO,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    elevation: 6,
    shadowColor: ROXO,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    marginTop: 2,
  },

  // Abas
  tabs: {
    flexDirection: 'row',
    backgroundColor: CARD_BG,
    borderBottomWidth: 1,
    borderBottomColor: BORDA,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: ROXO,
  },
  tabText: {
    color: TEXT_MUTED,
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: ROXO,
  },

  // Conteúdo
  tabContent: {
    flex: 1,
  },

  // Loading
  loadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15,15,26,0.6)',
    zIndex: 99,
  },

  // Busca
  buscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    backgroundColor: CARD_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDA,
    paddingHorizontal: 14,
  },
  buscaIcon: { fontSize: 16, marginRight: 8 },
  buscaInput: {
    flex: 1,
    color: TEXT,
    paddingVertical: 12,
    fontSize: 14,
  },
  buscaLimpar: {
    color: TEXT_MUTED,
    fontSize: 16,
    paddingLeft: 8,
  },

  // Lista
  lista: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  // Card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDA,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cardAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: ROXO,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardAvatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 18,
  },
  cardInfo: { flex: 1 },
  cardNome: {
    color: TEXT,
    fontWeight: '700',
    fontSize: 15,
  },
  cardEmail: {
    color: TEXT_MUTED,
    fontSize: 12,
    marginTop: 2,
  },
  cardId: {
    color: ROXO,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '600',
  },
  cardAcoes: {
    flexDirection: 'row',
    gap: 6,
  },
  btnEditar: {
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderRadius: 8,
    padding: 8,
  },
  btnEditarText: { fontSize: 16 },
  btnExcluir: {
    backgroundColor: 'rgba(255,71,87,0.15)',
    borderRadius: 8,
    padding: 8,
  },
  btnExcluirText: { fontSize: 16 },

  // Empty
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  emptyIcon: { fontSize: 52, marginBottom: 12 },
  emptyText: {
    color: TEXT_MUTED,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Formulário
  form: {
    padding: 24,
  },
  formTitle: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 24,
  },
  label: {
    color: TEXT_MUTED,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: BORDA,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    color: TEXT,
    fontSize: 15,
  },
  btnSalvar: {
    backgroundColor: ROXO,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    elevation: 4,
    shadowColor: ROXO,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  btnSalvarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  btnCancelar: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  btnCancelarText: {
    color: TEXT_MUTED,
    fontSize: 14,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#16162a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 28,
    borderTopWidth: 1,
    borderColor: BORDA,
  },
  modalTitulo: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  modalSubtitulo: {
    color: ROXO,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 16,
  },
});