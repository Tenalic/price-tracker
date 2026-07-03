import type { User, Category, Product, PriceEntry, UnitType } from '../types/index';

// Données initiales par défaut
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Fruits & Légumes', icon: 'apple', isCustom: false },
  { id: 'cat-2', name: 'Boissons', icon: 'coffee', isCustom: false },
  { id: 'cat-3', name: 'Épicerie', icon: 'shoppingbag', isCustom: false },
  { id: 'cat-4', name: 'Produits Laitiers', icon: 'milk', isCustom: false },
];

const INITIAL_PRODUCTS = (userId: string): Product[] => [
  {
    id: 'mock-prod-1',
    name: 'Bananes Cavendish',
    category: DEFAULT_CATEGORIES[0],
    unit: 'KG',
    lastPrice: 2.20,
    lastStore: 'Otera',
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // Il y a 3 jours
  },
  {
    id: 'mock-prod-2',
    name: 'Café Arabica Pur',
    category: DEFAULT_CATEGORIES[1],
    unit: 'UNIT',
    lastPrice: 3.49,
    lastStore: 'Carrefour',
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // Il y a 1 jour
  },
  {
    id: 'mock-prod-3',
    name: 'Lait Demi-Écrémé (Litre)',
    category: DEFAULT_CATEGORIES[3],
    unit: 'LITER',
    lastPrice: 1.05,
    lastStore: 'Auchan',
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // Il y a 5 jours
  }
];

const INITIAL_ENTRIES = (): PriceEntry[] => [
  {
    id: 'mock-entry-1',
    productId: 'mock-prod-1',
    price: 2.20,
    store: 'Otera',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-1-old',
    productId: 'mock-prod-1',
    price: 1.99,
    store: 'Otera',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-1-carrefour',
    productId: 'mock-prod-1',
    price: 2.50,
    store: 'Carrefour',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-2',
    productId: 'mock-prod-2',
    price: 3.49,
    store: 'Carrefour',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-2-old',
    productId: 'mock-prod-2',
    price: 3.75,
    store: 'Carrefour',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-2-otera',
    productId: 'mock-prod-2',
    price: 3.20,
    store: 'Otera',
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-entry-3',
    productId: 'mock-prod-3',
    price: 1.05,
    store: 'Auchan',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export const mockDb = {
  // --- HELPERS DB ---
  getData() {
    const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
    const categories = JSON.parse(localStorage.getItem('mock_categories') || '[]');
    const products = JSON.parse(localStorage.getItem('mock_products') || '[]');
    const entries = JSON.parse(localStorage.getItem('mock_entries') || '[]');
    return { users, categories, products, entries };
  },

  saveData(data: { users: any[]; categories: any[]; products: any[]; entries: any[] }) {
    localStorage.setItem('mock_users', JSON.stringify(data.users));
    localStorage.setItem('mock_categories', JSON.stringify(data.categories));
    localStorage.setItem('mock_products', JSON.stringify(data.products));
    localStorage.setItem('mock_entries', JSON.stringify(data.entries));
  },

  getCurrentUser(): User | null {
    const token = localStorage.getItem('price_tracker_token');
    if (!token || !token.startsWith('mock-token-')) return null;
    const email = token.replace('mock-token-', '');
    const { users } = this.getData();
    const user = users.find((u: any) => u.email === email);
    if (!user) return null;
    return { id: user.id, email: user.email, username: user.username };
  },

  // --- AUTH ---
  register(email: string, passwordHash: string, username: string) {
    const { users, categories, products, entries } = this.getData();
    if (users.some((u: any) => u.email === email)) {
      throw { response: { data: { message: 'Cet email est déjà associé à un compte.' } } };
    }
    const newUser = { id: `u-${Date.now()}`, email, passwordHash, username };
    const updatedUsers = [...users, newUser];
    
    // Initialise avec des produits et relevés de démo
    const userProducts = INITIAL_PRODUCTS(newUser.id).map(p => ({ ...p, userId: newUser.id }));
    const userEntries = INITIAL_ENTRIES().map(e => {
      // Lie au bon produit mocké
      return { ...e, userId: newUser.id };
    });

    this.saveData({
      users: updatedUsers,
      categories,
      products: [...products, ...userProducts],
      entries: [...entries, ...userEntries],
    });

    return {
      token: `mock-token-${email}`,
      user: { id: newUser.id, email: newUser.email, username: newUser.username },
    };
  },

  login(email: string, passwordHash: string) {
    const { users } = this.getData();
    const user = users.find((u: any) => u.email === email);
    if (!user) {
      // Pour faciliter le test, si aucun utilisateur n'existe, on le crée automatiquement au login
      return this.register(email, passwordHash, email.split('@')[0]);
    }
    return {
      token: `mock-token-${email}`,
      user: { id: user.id, email: user.email, username: user.username },
    };
  },

  // --- CATEGORIES ---
  getCategories(userId: string): Category[] {
    const { categories } = this.getData();
    // Filtre les catégories globales + personnalisées de cet utilisateur
    const userCats = categories.filter((c: any) => c.userId === userId);
    return [...DEFAULT_CATEGORIES, ...userCats];
  },

  createCategory(userId: string, name: string, icon: string): Category {
    const data = this.getData();
    const newCat: Category & { userId: string } = {
      id: `cat-${Date.now()}`,
      name,
      icon,
      isCustom: true,
      userId,
    };
    data.categories.push(newCat);
    this.saveData(data);
    return { id: newCat.id, name: newCat.name, icon: newCat.icon, isCustom: true };
  },

  deleteCategory(userId: string, catId: string) {
    const data = this.getData();
    // Vérifie si la catégorie appartient à l'utilisateur
    const cat = data.categories.find((c: any) => c.id === catId && c.userId === userId);
    if (!cat) throw { response: { status: 403, data: { message: 'Interdit' } } };

    // Vérifie si des produits y sont associés
    const hasProducts = data.products.some((p: any) => p.categoryId === catId && p.userId === userId);
    if (hasProducts) {
      throw { response: { data: { message: 'Des produits sont encore associés à cette catégorie.' } } };
    }

    data.categories = data.categories.filter((c: any) => c.id !== catId);
    this.saveData(data);
  },

  // --- PRODUCTS ---
  getProducts(userId: string, search?: string, categoryId?: string): Product[] {
    const { products, entries } = this.getData();
    let userProds = products.filter((p: any) => p.userId === userId);

    if (search) {
      userProds = userProds.filter((p: any) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (categoryId) {
      userProds = userProds.filter((p: any) => p.categoryId === categoryId);
    }

    const categories = this.getCategories(userId);

    // Enrichir chaque produit avec son dernier prix, magasin et catégorie complète
    return userProds.map((p: any) => {
      const prodEntries = entries.filter((e: any) => e.productId === p.id && e.userId === userId);
      const category = categories.find((c) => c.id === p.categoryId) || DEFAULT_CATEGORIES[0];
      
      let lastPrice: number | undefined;
      let lastStore: string | undefined;
      let updatedAt = p.updatedAt;

      if (prodEntries.length > 0) {
        // Trier par date pour trouver la plus récente
        const sorted = [...prodEntries].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        lastPrice = sorted[0].price;
        lastStore = sorted[0].store;
        updatedAt = sorted[0].createdAt || sorted[0].date;
      }

      return {
        id: p.id,
        name: p.name,
        category,
        unit: p.unit as UnitType,
        lastPrice,
        lastStore,
        updatedAt,
      };
    });
  },

  getProduct(userId: string, id: string): Product {
    const { products } = this.getData();
    const p = products.find((prod: any) => prod.id === id && prod.userId === userId);
    if (!p) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    const categories = this.getCategories(userId);
    const category = categories.find((c) => c.id === p.categoryId) || DEFAULT_CATEGORIES[0];

    return {
      id: p.id,
      name: p.name,
      category,
      unit: p.unit as UnitType,
      updatedAt: p.updatedAt,
      createdAt: p.createdAt,
    };
  },

  createProduct(userId: string, name: string, categoryId: string, unit: UnitType): Product {
    const data = this.getData();
    const newProd = {
      id: `prod-${Date.now()}`,
      name,
      categoryId,
      userId,
      unit,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.products.push(newProd);
    this.saveData(data);

    const categories = this.getCategories(userId);
    const category = categories.find((c) => c.id === categoryId) || DEFAULT_CATEGORIES[0];

    return {
      id: newProd.id,
      name: newProd.name,
      category,
      unit: newProd.unit as UnitType,
      updatedAt: newProd.updatedAt,
      createdAt: newProd.createdAt,
    };
  },

  updateProduct(userId: string, id: string, name: string, categoryId: string, unit: UnitType): Product {
    const data = this.getData();
    const idx = data.products.findIndex((p: any) => p.id === id && p.userId === userId);
    if (idx === -1) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    data.products[idx] = {
      ...data.products[idx],
      name,
      categoryId,
      unit,
      updatedAt: new Date().toISOString(),
    };
    this.saveData(data);

    const p = data.products[idx];
    const categories = this.getCategories(userId);
    const category = categories.find((c) => c.id === categoryId) || DEFAULT_CATEGORIES[0];

    return {
      id: p.id,
      name: p.name,
      category,
      unit: p.unit as UnitType,
      updatedAt: p.updatedAt,
      createdAt: p.createdAt,
    };
  },

  deleteProduct(userId: string, id: string) {
    const data = this.getData();
    const idx = data.products.findIndex((p: any) => p.id === id && p.userId === userId);
    if (idx === -1) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    // Supprime le produit
    data.products = data.products.filter((p: any) => !(p.id === id && p.userId === userId));
    // Supprime en cascade les relevés de prix associés
    data.entries = data.entries.filter((e: any) => !(e.productId === id && e.userId === userId));

    this.saveData(data);
  },

  // --- ENTRIES ---
  getPriceEntries(userId: string, productId: string): PriceEntry[] {
    const { entries } = this.getData();
    return entries.filter((e: any) => e.productId === productId && e.userId === userId);
  },

  createPriceEntry(userId: string, productId: string, price: number, store: string, date: string): PriceEntry {
    const data = this.getData();
    
    // Vérifie le produit
    const prodIdx = data.products.findIndex((p: any) => p.id === productId && p.userId === userId);
    if (prodIdx === -1) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    const newEntry: PriceEntry & { userId: string } = {
      id: `entry-${Date.now()}`,
      productId,
      userId,
      price,
      store,
      date,
      createdAt: new Date().toISOString(),
    };
    data.entries.push(newEntry);

    // Met à jour la date d'update du produit
    data.products[prodIdx].updatedAt = new Date().toISOString();

    this.saveData(data);
    return {
      id: newEntry.id,
      productId: newEntry.productId,
      price: newEntry.price,
      store: newEntry.store,
      date: newEntry.date,
      createdAt: newEntry.createdAt,
    };
  },

  updatePriceEntry(userId: string, productId: string, entryId: string, price: number, store: string, date: string): PriceEntry {
    const data = this.getData();
    
    // Vérifie le produit
    const prodIdx = data.products.findIndex((p: any) => p.id === productId && p.userId === userId);
    if (prodIdx === -1) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    const entryIdx = data.entries.findIndex((e: any) => e.id === entryId && e.productId === productId && e.userId === userId);
    if (entryIdx === -1) throw { response: { status: 404, data: { message: 'Relevé non trouvé' } } };

    data.entries[entryIdx] = {
      ...data.entries[entryIdx],
      price,
      store,
      date,
    };

    // Met à jour la date d'update du produit
    data.products[prodIdx].updatedAt = new Date().toISOString();

    this.saveData(data);

    const entry = data.entries[entryIdx];
    return {
      id: entry.id,
      productId: entry.productId,
      price: entry.price,
      store: entry.store,
      date: entry.date,
      createdAt: entry.createdAt,
    };
  },

  deletePriceEntry(userId: string, productId: string, entryId: string) {
    const data = this.getData();
    
    // Vérifie le produit
    const prodIdx = data.products.findIndex((p: any) => p.id === productId && p.userId === userId);
    if (prodIdx === -1) throw { response: { status: 404, data: { message: 'Produit non trouvé' } } };

    const entryIdx = data.entries.findIndex((e: any) => e.id === entryId && e.productId === productId && e.userId === userId);
    if (entryIdx === -1) throw { response: { status: 404, data: { message: 'Relevé non trouvé' } } };

    data.entries = data.entries.filter((e: any) => e.id !== entryId);
    
    // Met à jour la date d'update du produit
    data.products[prodIdx].updatedAt = new Date().toISOString();

    this.saveData(data);
  }
};

// Initialisation de la base factice locale lors du chargement du module
const initMockStorage = () => {
  if (!localStorage.getItem('mock_users')) {
    // Crée un utilisateur de démo par défaut
    const email = 'demo@example.com';
    const pwdHash = 'demo';
    const username = 'Demo User';
    
    const newUser = { id: 'u-demo', email, pwdHash, username };
    
    const categories = [] as any[];
    const products = INITIAL_PRODUCTS('u-demo').map(p => ({ ...p, userId: 'u-demo', categoryId: p.category.id }));
    const entries = INITIAL_ENTRIES().map(e => ({ ...e, userId: 'u-demo' }));
    
    localStorage.setItem('mock_users', JSON.stringify([newUser]));
    localStorage.setItem('mock_categories', JSON.stringify(categories));
    localStorage.setItem('mock_products', JSON.stringify(products));
    localStorage.setItem('mock_entries', JSON.stringify(entries));
  }
};

initMockStorage();
