import bcrypt from "bcryptjs";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

// Helper for generating UUIDs
const uuid = () => crypto.randomUUID();
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const STORE_COLLECTIONS = [
  "users",
  "refreshTokens",
  "complaints",
  "complaintEvents",
  "documents",
  "documentExtractions",
  "aiGenerations",
  "aiFeedbacks",
  "complaintDraftVersions",
  "knowledgeSources",
  "knowledgeChunks",
  "conversations",
  "chatMessages",
  "notifications",
  "reminders",
  "auditLogs",
] as const;

export class MemoryStore {
  users: any[] = [];
  refreshTokens: any[] = [];
  complaints: any[] = [];
  complaintEvents: any[] = [];
  documents: any[] = [];
  documentExtractions: any[] = [];
  aiGenerations: any[] = [];
  aiFeedbacks: any[] = [];
  complaintDraftVersions: any[] = [];
  knowledgeSources: any[] = [];
  knowledgeChunks: any[] = [];
  conversations: any[] = [];
  chatMessages: any[] = [];
  notifications: any[] = [];
  reminders: any[] = [];
  auditLogs: any[] = [];

  private readonly isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  private readonly storePath = this.isServerless
    ? path.join(os.tmpdir(), "resolveai-store.json")
    : path.resolve(__dirname, "../../data/store.json");
  private readonly persistEnabled = !process.env.VITEST && process.env.NODE_ENV !== "test";

  constructor() {
    if (!this.loadFromDisk()) {
      this.seed();
      this.saveToDisk();
    }
  }

  private loadFromDisk(): boolean {
    if (!this.persistEnabled || !fs.existsSync(this.storePath)) return false;
    try {
      const raw = fs.readFileSync(this.storePath, "utf-8");
      const parsed = JSON.parse(raw, (_key, value) =>
        typeof value === "string" && ISO_DATE_RE.test(value) ? new Date(value) : value
      );
      for (const key of STORE_COLLECTIONS) {
        if (Array.isArray(parsed[key])) {
          (this as any)[key] = parsed[key];
        }
      }
      return this.users.length > 0;
    } catch (err) {
      console.warn("[MemoryStore] Failed to load persisted state, re-seeding:", (err as Error).message);
      return false;
    }
  }

  saveToDisk(): void {
    if (!this.persistEnabled) return;
    try {
      fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
      const snapshot: Record<string, any[]> = {};
      for (const key of STORE_COLLECTIONS) {
        snapshot[key] = (this as any)[key];
      }
      fs.writeFileSync(this.storePath, JSON.stringify(snapshot, null, 2), "utf-8");
    } catch (err) {
      console.warn("[MemoryStore] Failed to persist state:", (err as Error).message);
    }
  }

  private seed() {
    const salt = bcrypt.genSaltSync(10);
    const consumerPass = bcrypt.hashSync("Consumer@12345", salt);
    const adminPass = bcrypt.hashSync("Admin@12345", salt);
    const reviewerPass = bcrypt.hashSync("Reviewer@12345", salt);
    const resolveAiPass = bcrypt.hashSync("ResolveAI@2026", salt);

    const consumerId = "11111111-1111-1111-1111-111111111111";
    const adminId = "22222222-2222-2222-2222-222222222222";
    const reviewerId = "33333333-3333-3333-3333-333333333333";

    this.users.push(
      {
        id: consumerId,
        name: "Rahul Consumer",
        email: "consumer@resolve-ai.internal",
        passwordHash: consumerPass,
        role: "CONSUMER",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "11111111-1111-1111-1111-111111111112",
        name: "Rajesh Kumar",
        email: "consumer@example.com",
        passwordHash: resolveAiPass,
        role: "CONSUMER",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: adminId,
        name: "Admin Supervisor",
        email: "admin@resolve-ai.internal",
        passwordHash: adminPass,
        role: "ADMIN",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "22222222-2222-2222-2222-222222222223",
        name: "Super Admin",
        email: "admin@resolveai.in",
        passwordHash: resolveAiPass,
        role: "ADMIN",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: reviewerId,
        name: "Support Reviewer",
        email: "reviewer@resolve-ai.internal",
        passwordHash: reviewerPass,
        role: "SUPPORT_REVIEWER",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "33333333-3333-3333-3333-333333333334",
        name: "Staff Reviewer",
        email: "reviewer@resolveai.in",
        passwordHash: resolveAiPass,
        role: "SUPPORT_REVIEWER",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    );

    // Seed Statutory Knowledge Sources
    const cpaSourceId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const ecomSourceId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

    this.knowledgeSources.push(
      {
        id: cpaSourceId,
        title: "Consumer Protection Act, 2019 (Act No. 35 of 2019)",
        sourceUrl: "https://consumeraffairs.nic.in/acts-and-rules/consumer-protection",
        sourceType: "STATUTE",
        description: "Primary codified statute governing consumer rights, product liability, and dispute redressal commissions in India.",
        approvalStatus: "APPROVED",
        lastIngestedAt: new Date(),
        createdAt: new Date(),
      },
      {
        id: ecomSourceId,
        title: "Consumer Protection (E-Commerce) Rules, 2020",
        sourceUrl: "https://consumeraffairs.nic.in/e-commerce-rules-2020",
        sourceType: "REGULATION",
        description: "Statutory rules governing marketplace entities, nodal grievance officers, and refunds.",
        approvalStatus: "APPROVED",
        lastIngestedAt: new Date(),
        createdAt: new Date(),
      }
    );

    // Seed Knowledge Chunks
    this.knowledgeChunks.push(
      {
        id: uuid(),
        sourceId: cpaSourceId,
        content: "Section 35 of CPA 2019 provides that a consumer dispute complaint may be instituted before the District Commission within whose local jurisdiction the consumer resides or personally works for gain. Section 69 specifies a 2-year limitation period from the date the cause of action arose.",
        chunkIndex: 0,
        metadata: { section: "Section 35 & 69 (Jurisdiction & Limitation)" },
        source: this.knowledgeSources[0],
        createdAt: new Date(),
      },
      {
        id: uuid(),
        sourceId: cpaSourceId,
        content: "Section 2(11) defines 'Deficiency' as any fault, imperfection, shortcoming or inadequacy in the quality, nature and manner of performance required under law or undertaking. Section 84 establishes product manufacturer liability for manufacturing defects.",
        chunkIndex: 1,
        metadata: { section: "Section 2(11) & 84 (Deficiency & Product Liability)" },
        source: this.knowledgeSources[0],
        createdAt: new Date(),
      },
      {
        id: uuid(),
        sourceId: ecomSourceId,
        content: "Rule 5 of E-Commerce Rules 2020 mandates that every e-commerce entity designate a Nodal Person of Contact for 24x7 coordination and acknowledge consumer grievances within forty-eight hours, resolving them within one month.",
        chunkIndex: 0,
        metadata: { section: "Rule 5 (Grievance Redressal Timelines)" },
        source: this.knowledgeSources[1],
        createdAt: new Date(),
      }
    );

    // Seed Sample Complaint for primary consumer and demo consumer
    const sampleComplaintId = "44444444-4444-4444-4444-444444444444";
    const demoComplaintId = "55555555-5555-5555-5555-555555555555";
    const demoConsumerId = "11111111-1111-1111-1111-111111111112";

    this.complaints.push(
      {
        id: sampleComplaintId,
        userId: consumerId,
        title: "Smartphone Display Flickering & Service Center Refusal",
        description: "Screen began flickering violently 2 weeks after delivery. Authorized service center claimed liquid damage without diagnostic inspection. No moisture exposure occurred.",
        category: "ELECTRONICS_AND_APPLIANCES",
        companyName: "MobileTech India Retail Ltd",
        purchaseDate: new Date("2026-01-15"),
        purchaseAmount: 24999.0,
        productName: "MegaPhone Pro 5G",
        status: "SUBMITTED",
        priority: "HIGH",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: demoComplaintId,
        userId: demoConsumerId,
        title: "Smart TV Panel Dead Pixels & Warranty Denial",
        description: "4K QLED TV developed vertical green lines within 3 months of purchase. Brand technician confirmed panel defect verbally, but support later closed the ticket citing physical stress without evidence.",
        category: "ELECTRONICS_AND_APPLIANCES",
        companyName: "VisionPlus Electronics Pvt Ltd",
        purchaseDate: new Date("2026-09-10"),
        purchaseAmount: 42990.0,
        productName: "VisionPlus 55-inch QLED Smart TV",
        status: "DRAFT_GENERATED",
        priority: "HIGH",
        createdAt: new Date(Date.now() - 3600000 * 48),
        updatedAt: new Date(),
      }
    );

    this.complaintEvents.push(
      {
        id: uuid(),
        complaintId: sampleComplaintId,
        actorId: consumerId,
        previousStatus: "DRAFT",
        newStatus: "DRAFT",
        description: "Complaint record initialized as DRAFT",
        createdAt: new Date(Date.now() - 3600000 * 24),
      },
      {
        id: uuid(),
        complaintId: sampleComplaintId,
        actorId: consumerId,
        previousStatus: "DRAFT",
        newStatus: "SUBMITTED",
        description: "Consumer uploaded tax invoice and submitted dispute for legal notice drafting.",
        createdAt: new Date(),
      },
      {
        id: uuid(),
        complaintId: demoComplaintId,
        actorId: demoConsumerId,
        previousStatus: "DRAFT",
        newStatus: "SUBMITTED",
        description: "Dispute filed with purchase invoice and warranty details.",
        createdAt: new Date(Date.now() - 3600000 * 24),
      },
      {
        id: uuid(),
        complaintId: demoComplaintId,
        actorId: demoConsumerId,
        previousStatus: "SUBMITTED",
        newStatus: "DRAFT_GENERATED",
        description: "Formal 15-day cure notice generated under Consumer Protection Act, 2019.",
        createdAt: new Date(),
      }
    );

    this.notifications.push(
      {
        id: uuid(),
        userId: consumerId,
        title: "Welcome to ResolveAI",
        message: "Your consumer protection account is active. File disputes, upload invoices, or ask our Grounded AI Assistant.",
        type: "SYSTEM",
        readAt: null,
        createdAt: new Date(),
      },
      {
        id: uuid(),
        userId: demoConsumerId,
        title: "Welcome to ResolveAI",
        message: "Your demo consumer workspace is pre-loaded with a sample dispute so you can explore AI gap analysis and legal notice drafting.",
        type: "SYSTEM",
        readAt: null,
        createdAt: new Date(),
      }
    );
  }

  // Model implementations
  user = {
    findUnique: async ({ where }: any) => {
      if (where.id) return this.users.find((u) => u.id === where.id) || null;
      if (where.email) return this.users.find((u) => u.email.toLowerCase() === where.email.toLowerCase()) || null;
      return null;
    },
    create: async ({ data }: any) => {
      const newUser = {
        id: uuid(),
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role || "CONSUMER",
        emailVerified: data.emailVerified ?? false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.push(newUser);
      return newUser;
    },
    findMany: async ({ skip = 0, take = 50 }: any = {}) => {
      return this.users.slice(skip, skip + take).map((u) => {
        const { passwordHash, ...rest } = u;
        return {
          ...rest,
          _count: {
            complaints: this.complaints.filter((c) => c.userId === u.id).length,
            documents: this.documents.filter((d) => d.userId === u.id).length,
          },
        };
      });
    },
    count: async () => this.users.length,
  };

  refreshToken = {
    create: async ({ data }: any) => {
      const record = {
        id: uuid(),
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: new Date(data.expiresAt),
        revokedAt: null,
        createdAt: new Date(),
      };
      this.refreshTokens.push(record);
      return record;
    },
    findUnique: async ({ where }: any) => {
      if (where.id) return this.refreshTokens.find((r) => r.id === where.id) || null;
      return null;
    },
    findFirst: async ({ where }: any) => {
      return (
        this.refreshTokens.find((r) => {
          if (where.tokenHash && r.tokenHash !== where.tokenHash) return false;
          if (where.userId && r.userId !== where.userId) return false;
          return true;
        }) || null
      );
    },
    update: async ({ where, data }: any) => {
      const r = this.refreshTokens.find((t) => t.id === where.id);
      if (r) Object.assign(r, data);
      return r;
    },
    updateMany: async ({ where, data }: any) => {
      let count = 0;
      this.refreshTokens.forEach((r) => {
        if (where.userId && r.userId === where.userId) {
          Object.assign(r, data);
          count++;
        }
      });
      return { count };
    },
  };

  complaint = {
    create: async ({ data }: any) => {
      const newC = {
        id: uuid(),
        userId: data.userId,
        title: data.title,
        description: data.description,
        category: data.category,
        companyName: data.companyName,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
        purchaseAmount: data.purchaseAmount ?? null,
        productName: data.productName ?? null,
        status: data.status || "DRAFT",
        priority: data.priority || "MEDIUM",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.complaints.unshift(newC);
      return newC;
    },
    findMany: async ({ where = {}, skip = 0, take = 10, orderBy }: any = {}) => {
      let list = this.complaints.filter((c) => {
        if (where.userId && c.userId !== where.userId) return false;
        if (where.status && c.status !== where.status) return false;
        if (where.category && c.category !== where.category) return false;
        if (where.priority && c.priority !== where.priority) return false;
        if (where.OR) {
          const s = where.OR[0]?.title?.contains?.toLowerCase();
          if (s) {
            const matches =
              c.title?.toLowerCase().includes(s) ||
              c.companyName?.toLowerCase().includes(s) ||
              c.description?.toLowerCase().includes(s);
            if (!matches) return false;
          }
        }
        return true;
      });

      return list.slice(skip, skip + take).map((c) => ({
        ...c,
        _count: {
          documents: this.documents.filter((d) => d.complaintId === c.id).length,
          events: this.complaintEvents.filter((e) => e.complaintId === c.id).length,
          draftVersions: this.complaintDraftVersions.filter((v) => v.complaintId === c.id).length,
        },
      }));
    },
    findUnique: async ({ where }: any) => {
      const c = this.complaints.find((x) => x.id === where.id);
      if (!c) return null;
      const user = this.users.find((u) => u.id === c.userId);
      const docs = this.documents
        .filter((d) => d.complaintId === c.id)
        .map((d) => ({
          ...d,
          extraction: this.documentExtractions.find((e) => e.documentId === d.id) || null,
        }));
      const events = this.complaintEvents
        .filter((e) => e.complaintId === c.id)
        .map((e) => ({
          ...e,
          actor: this.users.find((u) => u.id === e.actorId) || { name: "User", role: "CONSUMER" },
        }))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const draftVersions = this.complaintDraftVersions
        .filter((v) => v.complaintId === c.id)
        .sort((a, b) => b.version - a.version);
      const reminders = this.reminders.filter((r) => r.complaintId === c.id);

      return {
        ...c,
        user: user ? { id: user.id, name: user.name, email: user.email } : null,
        documents: docs,
        events,
        draftVersions,
        reminders,
      };
    },
    update: async ({ where, data }: any) => {
      const c = this.complaints.find((x) => x.id === where.id);
      if (c) {
        Object.assign(c, data);
        c.updatedAt = new Date();
      }
      return c;
    },
    delete: async ({ where }: any) => {
      const idx = this.complaints.findIndex((x) => x.id === where.id);
      if (idx !== -1) this.complaints.splice(idx, 1);
      return { id: where.id };
    },
    count: async ({ where = {} }: any = {}) => {
      return this.complaints.filter((c) => {
        if (where.userId && c.userId !== where.userId) return false;
        if (where.status && c.status !== where.status) return false;
        return true;
      }).length;
    },
    groupBy: async ({ by }: any) => {
      const key = by[0];
      const counts: Record<string, number> = {};
      this.complaints.forEach((c) => {
        const val = c[key] || "UNKNOWN";
        counts[val] = (counts[val] || 0) + 1;
      });
      return Object.entries(counts).map(([k, v]) => ({
        [key]: k,
        _count: { id: v },
      }));
    },
  };

  complaintEvent = {
    create: async ({ data }: any) => {
      const ev = {
        id: uuid(),
        complaintId: data.complaintId,
        actorId: data.actorId,
        previousStatus: data.previousStatus,
        newStatus: data.newStatus,
        description: data.description,
        createdAt: new Date(),
      };
      this.complaintEvents.push(ev);
      return ev;
    },
    findMany: async ({ where = {}, orderBy }: any = {}) => {
      return this.complaintEvents
        .filter((e) => !where.complaintId || e.complaintId === where.complaintId)
        .map((e) => ({
          ...e,
          actor: this.users.find((u) => u.id === e.actorId) || { name: "User", role: "CONSUMER" },
        }))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    },
  };

  document = {
    create: async ({ data }: any) => {
      const doc = {
        id: uuid(),
        complaintId: data.complaintId,
        userId: data.userId,
        originalName: data.originalName,
        storageKey: data.storageKey,
        mimeType: data.mimeType,
        fileSize: data.fileSize,
        processingStatus: data.processingStatus || "PENDING",
        createdAt: new Date(),
      };
      this.documents.push(doc);
      return doc;
    },
    findUnique: async ({ where }: any) => {
      const doc = this.documents.find((d) => d.id === where.id);
      if (!doc) return null;
      return {
        ...doc,
        extraction: this.documentExtractions.find((e) => e.documentId === doc.id) || null,
      };
    },
    update: async ({ where, data }: any) => {
      const d = this.documents.find((x) => x.id === where.id);
      if (d) Object.assign(d, data);
      return d;
    },
    delete: async ({ where }: any) => {
      const idx = this.documents.findIndex((x) => x.id === where.id);
      if (idx !== -1) this.documents.splice(idx, 1);
      return { id: where.id };
    },
    count: async () => this.documents.length,
  };

  documentExtraction = {
    upsert: async ({ where, create, update }: any) => {
      let ext = this.documentExtractions.find((e) => e.documentId === where.documentId);
      if (ext) {
        Object.assign(ext, update);
      } else {
        ext = { id: uuid(), ...create, createdAt: new Date() };
        this.documentExtractions.push(ext);
      }
      return ext;
    },
    update: async ({ where, data }: any) => {
      let ext = this.documentExtractions.find((e) => e.id === where.id || e.documentId === where.documentId);
      if (ext) Object.assign(ext, data);
      return ext;
    },
  };

  aIGeneration = {
    create: async ({ data }: any) => {
      const gen = {
        id: uuid(),
        ...data,
        createdAt: new Date(),
      };
      this.aiGenerations.push(gen);
      return gen;
    },
    count: async () => this.aiGenerations.length,
  };

  aIFeedback = {
    create: async ({ data }: any) => {
      const fb = {
        id: uuid(),
        ...data,
        createdAt: new Date(),
      };
      this.aiFeedbacks.push(fb);
      return fb;
    },
  };

  complaintDraftVersion = {
    findFirst: async ({ where, orderBy }: any = {}) => {
      const versions = this.complaintDraftVersions
        .filter((v) => !where.complaintId || v.complaintId === where.complaintId)
        .sort((a, b) => b.version - a.version);
      return versions[0] || null;
    },
    findUnique: async ({ where }: any) => {
      return this.complaintDraftVersions.find((v) => v.id === where.id) || null;
    },
    findMany: async ({ where, orderBy }: any = {}) => {
      return this.complaintDraftVersions
        .filter((v) => !where.complaintId || v.complaintId === where.complaintId)
        .sort((a, b) => b.version - a.version);
    },
    create: async ({ data }: any) => {
      const v = {
        id: uuid(),
        ...data,
        createdAt: new Date(),
      };
      this.complaintDraftVersions.unshift(v);
      return v;
    },
  };

  knowledgeSource = {
    findMany: async () =>
      this.knowledgeSources.map((s) => ({
        ...s,
        _count: {
          chunks: this.knowledgeChunks.filter((c) => c.sourceId === s.id).length,
        },
      })),
    findUnique: async ({ where }: any) => this.knowledgeSources.find((s) => s.id === where.id) || null,
    create: async ({ data }: any) => {
      const s = { id: uuid(), ...data, createdAt: new Date() };
      this.knowledgeSources.push(s);
      return s;
    },
    update: async ({ where, data }: any) => {
      const s = this.knowledgeSources.find((x) => x.id === where.id);
      if (s) Object.assign(s, data);
      return s;
    },
  };

  knowledgeChunk = {
    findMany: async ({ where, include }: any = {}) => {
      return this.knowledgeChunks.map((chunk) => ({
        ...chunk,
        source: this.knowledgeSources.find((s) => s.id === chunk.sourceId),
      }));
    },
    create: async ({ data }: any) => {
      const c = { id: uuid(), ...data, createdAt: new Date() };
      this.knowledgeChunks.push(c);
      return c;
    },
  };

  conversation = {
    create: async ({ data }: any) => {
      const conv = { id: uuid(), ...data, createdAt: new Date(), updatedAt: new Date() };
      this.conversations.push(conv);
      return conv;
    },
  };

  chatMessage = {
    create: async ({ data }: any) => {
      const msg = { id: uuid(), ...data, createdAt: new Date() };
      this.chatMessages.push(msg);
      return msg;
    },
  };

  notification = {
    findMany: async ({ where, take = 20, orderBy }: any = {}) => {
      return this.notifications
        .filter((n) => !where.userId || n.userId === where.userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, take);
    },
    count: async ({ where = {} }: any = {}) => {
      return this.notifications.filter((n) => {
        if (where.userId && n.userId !== where.userId) return false;
        if (where.readAt === null && n.readAt !== null) return false;
        return true;
      }).length;
    },
    findFirst: async ({ where }: any) => {
      return this.notifications.find((n) => n.id === where.id && (!where.userId || n.userId === where.userId)) || null;
    },
    update: async ({ where, data }: any) => {
      const n = this.notifications.find((x) => x.id === where.id);
      if (n) Object.assign(n, data);
      return n;
    },
    updateMany: async ({ where, data }: any) => {
      let count = 0;
      this.notifications.forEach((n) => {
        if (!where.userId || n.userId === where.userId) {
          if (where.readAt === null && n.readAt === null) {
            Object.assign(n, data);
            count++;
          }
        }
      });
      return { count };
    },
    create: async ({ data }: any) => {
      const n = { id: uuid(), ...data, createdAt: new Date() };
      this.notifications.unshift(n);
      return n;
    },
  };

  reminder = {
    findMany: async ({ where = {} }: any = {}) => {
      return this.reminders
        .filter((r) => !where.userId || r.userId === where.userId)
        .map((r) => ({
          ...r,
          complaint: this.complaints.find((c) => c.id === r.complaintId) || null,
        }))
        .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    },
    findFirst: async ({ where }: any) => {
      return this.reminders.find((r) => r.id === where.id && (!where.userId || r.userId === where.userId)) || null;
    },
    create: async ({ data }: any) => {
      const r = { id: uuid(), ...data, createdAt: new Date() };
      this.reminders.push(r);
      return r;
    },
    update: async ({ where, data }: any) => {
      const r = this.reminders.find((x) => x.id === where.id);
      if (r) Object.assign(r, data);
      return r;
    },
    delete: async ({ where }: any) => {
      const idx = this.reminders.findIndex((x) => x.id === where.id);
      if (idx !== -1) this.reminders.splice(idx, 1);
      return { id: where.id };
    },
  };

  auditLog = {
    findMany: async ({ take = 50 }: any = {}) => {
      return this.auditLogs.slice(0, take);
    },
  };

  $transaction = async (fnOrArray: any) => {
    if (typeof fnOrArray === "function") {
      return await fnOrArray(this);
    }
    return Promise.all(fnOrArray);
  };
}

export const memoryStore = new MemoryStore();
