import * as SQLite from 'expo-sqlite';

//----------------------------------------------------------------------------
// Função para abrir ou criar o banco de dados
async function Banco() {
    try {
        const db = await SQLite.openDatabaseAsync('DDM2.db');
        console.log('Banco de dados aberto');
        return db;
    } catch (error) {
        console.log(error);
    }
}

//----------------------------------------------------------------------------
async function createTable(db: SQLite.SQLiteDatabase) {
    try {
        await db.execAsync(`
            PRAGMA journal_mode = WAL;
            CREATE TABLE IF NOT EXISTS USUARIO (
                ID_US  INTEGER PRIMARY KEY AUTOINCREMENT,
                NOME_US VARCHAR(100),
                EMAIL_US VARCHAR(100)
            );
        `);
        console.log('Tabela USUARIO criada');
    } catch (error) {
        console.log('Erro ao criar tabela', error);
    }
}

//----------------------------------------------------------------------------
async function insertUsuario(db: SQLite.SQLiteDatabase, nome: string, email: string) {
    try {
        await db.runAsync(
            "INSERT INTO USUARIO (NOME_US, EMAIL_US) VALUES (?, ?)",
            nome, email
        );
        console.log('Usuario inserido');
    } catch (error) {
        console.log('Erro ao inserir usuario', error);
    }
}

//----------------------------------------------------------------------------
async function selectUsuarios(db: SQLite.SQLiteDatabase) {
    try {
        const result = await db.getAllAsync('SELECT * FROM USUARIO ORDER BY ID_US DESC');
        console.log('Usuarios encontrados');
        return result;
    } catch (erro) {
        console.log('Erro ao buscar usuarios', erro);
    }
}

//----------------------------------------------------------------------------
async function selectUsuarioById(db: SQLite.SQLiteDatabase, id: number) {
    try {
        const result = await db.getFirstAsync('SELECT * FROM USUARIO WHERE ID_US = ?', id);
        console.log('Usuario encontrado');
        return result;
    } catch (erro) {
        console.log('Erro ao buscar usuario', erro);
    }
}

//----------------------------------------------------------------------------
async function selectUsuarioNome(db: SQLite.SQLiteDatabase, nome: string) {
    try {
        const result = await db.getAllAsync('SELECT * FROM USUARIO WHERE NOME_US LIKE ?', `%${nome}%`);
        console.log('Usuario encontrado');
        return result;
    } catch (erro) {
        console.log('Erro ao buscar usuario', erro);
    }
}

//----------------------------------------------------------------------------
async function deleteUsuario(db: SQLite.SQLiteDatabase, id: number) {
    try {
        await db.runAsync('DELETE FROM USUARIO WHERE ID_US = ?', id);
        console.log('Usuario excluido');
    } catch (error) {
        console.log('Erro ao excluir usuario', error);
    }
}

//----------------------------------------------------------------------------
async function updateUsuario(db: SQLite.SQLiteDatabase, id: number, nome: string, email: string) {
    try {
        await db.runAsync(
            'UPDATE USUARIO SET NOME_US = ?, EMAIL_US = ? WHERE ID_US = ?',
            nome, email, id
        );
        console.log('Usuario atualizado');
    } catch (error) {
        console.log('Erro ao atualizar usuario', error);
    }
}

//----------------------------------------------------------------------------
async function dropTable(db: SQLite.SQLiteDatabase) {
    await db.execAsync('DROP TABLE IF EXISTS USUARIO');
    console.log('Tabela USUARIO excluida');
}

export {
    Banco, createTable, insertUsuario, selectUsuarios, selectUsuarioById,
    selectUsuarioNome, deleteUsuario, updateUsuario, dropTable
};
