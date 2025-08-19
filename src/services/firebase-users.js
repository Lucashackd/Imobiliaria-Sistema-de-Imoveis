import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebase";

const COLLECTION_NAME = "usuarios_externo";

// Converte dados do Firebase para objeto User
function convertFirebaseToUser(id, data) {
  return {
    id,
    email: data.email,
    nome: data.nome,
    cpf: data.cpf,
    status: data.status,
    createdAt:
      data.createdAt && typeof data.createdAt.toDate === "function"
        ? data.createdAt.toDate()
        : new Date(),
    updatedAt:
      data.updatedAt && typeof data.updatedAt.toDate === "function"
        ? data.updatedAt.toDate()
        : new Date(),
  };
}

// Converte User para dados do Firebase
function convertUserToFirebase(user) {
  return {
    email: user.email,
    nome: user.nome,
    cpf: user.cpf,
    status: user.status,
    createdAt:
      user.createdAt instanceof Date
        ? Timestamp.fromDate(user.createdAt)
        : Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
}

export const userService = {
  // Buscar todos os usuários
  async getAllUsers() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map((doc) =>
        convertFirebaseToUser(doc.id, doc.data())
      );
    } catch (error) {
      throw new Error("Falha ao carregar usuários");
    }
  },

  // Buscar usuário por ID
  async getUserById(id) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return convertFirebaseToUser(docSnap.id, docSnap.data());
      }

      return null;
    } catch (error) {
      throw new Error("Falha ao carregar usuário");
    }
  },

  // Buscar usuário por email
  async getUserByEmail(email) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where("email", "==", email)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const userData = convertFirebaseToUser(doc.id, doc.data());
        return userData;
      }

      return null;
    } catch (error) {
      throw new Error("Falha ao carregar usuário");
    }
  },

  // Adicionar novo usuário
  async addUser(userData) {
    try {
      // Verificar se email já existe
      const existingUser = await this.getUserByEmail(userData.email);
      if (existingUser) {
        throw new Error("Email já está em uso");
      }

      const newUser = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: true, // Usuário ativo por padrão
      };

      const docRef = await addDoc(
        collection(db, COLLECTION_NAME),
        convertUserToFirebase(newUser)
      );

      return {
        id: docRef.id,
        ...newUser,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao adicionar usuário");
    }
  },

  // Adicionar usuário com ID customizado (para sync com Firebase Auth)
  async addUserWithCustomId(customId, userData) {
    try {
      // Verificar se usuário com este ID já existe
      const existingUser = await this.getUserById(customId);
      if (existingUser) {
        throw new Error("Usuário com este ID já existe");
      }

      // Verificar se email já existe
      const existingEmailUser = await this.getUserByEmail(userData.email);
      if (existingEmailUser) {
        throw new Error("Email já está em uso");
      }

      const newUser = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Usar setDoc para definir ID customizado
      const docRef = doc(db, COLLECTION_NAME, customId);
      await setDoc(docRef, convertUserToFirebase(newUser));

      return {
        id: customId,
        ...newUser,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao adicionar usuário");
    }
  },

  // Atualizar usuário
  async updateUser(id, userData) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);

      // Se está atualizando email, verificar se não existe
      if (userData.email) {
        const existingUser = await this.getUserByEmail(userData.email);
        if (existingUser && existingUser.id !== id) {
          throw new Error("Email já está em uso");
        }
      }

      const updateData = {
        ...userData,
        updatedAt: Timestamp.now(),
      };

      await updateDoc(docRef, updateData);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao atualizar usuário");
    }
  },

  // Desativa o usuário do sistema
  async disableUser(userId) {
    try {
      // Tornar o status do usuário para false, desativando-o
      await updateDoc(doc(db, COLLECTION_NAME, userId), { status: false });
    } catch (error) {
      throw error;
    }
  },

  // Excluir usuário e todo seu histórico em cascata
  async deleteUser(userId, options) {
    try {
      // 1. Deletar todas as subcoleções do usuário
      await this.deleteUserSubcollections(userId);

      // 2. Opcionalmente limpar referências em clientes
      if (options?.cleanClientReferences) {
        await this.cleanUserReferencesInClientes(userId);
      }

      // 3. Excluir o usuário do firestore
      await deleteDoc(doc(db, COLLECTION_NAME, userId));
    } catch (error) {
      throw error;
    }
  },

  // Função para deletar subcoleções do usuário
  async deleteUserSubcollections(userId) {
    try {
      // Lista de possíveis subcoleções que um usuário pode ter
      const subcollections = ["historico", "configuracoes", "sessoes"];

      for (const subcollectionName of subcollections) {
        await this.deleteSubcollection(userId, subcollectionName);
      }
    } catch (error) {
      // Não falhar a exclusão por causa disso - apenas logar o erro
    }
  },

  // Função auxiliar para deletar uma subcoleção específica
  async deleteSubcollection(documentId, subcollectionName) {
    try {
      const subcollectionRef = collection(
        db,
        COLLECTION_NAME,
        documentId,
        subcollectionName
      );
      const snapshot = await getDocs(subcollectionRef);

      if (!snapshot.empty) {
        const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
    } catch {
      // Continuar mesmo se houver erro - pode não existir a subcoleção
    }
  },

  // Função auxiliar para limpar referências do usuário em clientes (opcional)
  async cleanUserReferencesInClientes(userId) {
    try {
      const clientesRef = collection(db, "clientes_externo");

      // Buscar clientes criados ou atualizados por este usuário
      const createdByQuery = query(
        clientesRef,
        where("createdBy", "==", userId)
      );
      const updatedByQuery = query(
        clientesRef,
        where("updatedBy", "==", userId)
      );

      const [createdBySnapshot, updatedBySnapshot] = await Promise.all([
        getDocs(createdByQuery),
        getDocs(updatedByQuery),
      ]);

      const updatePromises = [];

      // Atualizar clientes onde o usuário é o criador
      createdBySnapshot.forEach((clienteDoc) => {
        const updatePromise = updateDoc(clienteDoc.ref, {
          createdBy: "[Usuário deletado]",
        });
        updatePromises.push(updatePromise);
      });

      // Atualizar clientes onde o usuário fez a última atualização
      updatedBySnapshot.forEach((clienteDoc) => {
        // Evitar duplicatas se o usuário for tanto criador quanto último atualizador
        if (!createdBySnapshot.docs.some((doc) => doc.id === clienteDoc.id)) {
          const updatePromise = updateDoc(clienteDoc.ref, {
            updatedBy: "[Usuário deletado]",
          });
          updatePromises.push(updatePromise);
        }
      });

      await Promise.all(updatePromises);
    } catch (error) {
      // Não falhar a exclusão por causa disso - apenas logar o erro
    }
  },

  async activateUser(userId) {
    try {
      const userRef = doc(db, COLLECTION_NAME, userId);
      await updateDoc(userRef, { status: true });
    } catch (error) {
      throw error;
    }
  },
};
