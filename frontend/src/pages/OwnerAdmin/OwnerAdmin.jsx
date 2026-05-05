import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./OwnerAdmin.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import {
  addOwnerContentItem,
  deleteOwnerContentItem,
  deleteOwnerSignal,
  getOwnerContent,
  getOwnerFileLibrary,
  getOwnerSignals,
  saveOwnerSignal,
  subscribeOwnerContent,
  toggleOwnerContentPublish,
  updateOwnerContentItem,
  updateSignalPublishState,
} from "../../utils/contentStore";

const navSections = [
  { key: "home", label: "Admin Home" },
  { key: "signals", label: "Signals CMS" },
  { key: "news", label: "News & Videos" },
  { key: "content", label: "Blogs & Media" },
  { key: "learning", label: "Courses & Files" },
  { key: "library", label: "Media Library" },
  { key: "settings", label: "Settings" },
];

const sectionGroups = {
  news: ["news", "videos", "newsletters"],
  content: ["blogs", "images"],
  learning: ["courses", "files"],
};

const sectionConfig = {
  news: {
    title: "FXHB News",
    note: "Publish FXHB market updates, urgent desk notes, and premium commentary for members.",
    createLabel: "Add news post",
  },
  videos: {
    title: "Videos",
    note: "Upload member briefings, recorded desk sessions, and embedded premium video updates.",
    createLabel: "Add video",
  },
  blogs: {
    title: "Blogs",
    note: "Manage long-form market articles, SEO posts, and educational commentary.",
    createLabel: "Add blog",
  },
  courses: {
    title: "Courses",
    note: "Organize academy content, premium classes, and learning pathways.",
    createLabel: "Add course",
  },
  newsletters: {
    title: "Newsletters",
    note: "Prepare member mailouts, briefings, and FXHB campaign content.",
    createLabel: "Add newsletter",
  },
  images: {
    title: "Images",
    note: "Store covers, banners, thumbnails, and media artwork used across the workspace.",
    createLabel: "Add image asset",
  },
  files: {
    title: "Files",
    note: "Upload decks, PDFs, downloads, and internal resources for editors and members.",
    createLabel: "Add file",
  },
};

const sectionHeroCopy = {
  home: {
    title: "Admin workspace",
    description: "Create, manage, publish, update, remove, and organize all FXHB digital content from one central control room, including forex news, trading blogs, market updates, downloadable files, educational courses, and member-only media. Streamline the full content management workflow for FXHB by controlling publishing, editing, media organization, and content delivery across the platform. Maintain a structured hub for FX trading resources, forex education content, member assets, and branded media to support engagement, retention, and a seamless user experience.",
  },
  signals: {
    title: "Signals CMS",
    description: "Publish timely FXHB desk updates, member briefings, and premium market commentary to keep traders informed on live forex conditions, market sentiment, and high-value trading opportunities. Deliver consistent trading insights, forex analysis, and exclusive member content that strengthens engagement and supports better decision-making across the FXHB community.",
  },
  news: {
    title: "News & Videos",
    description: "Publish timely FXHB desk updates, member briefings, and premium market commentary to keep traders informed on live forex conditions, market sentiment, and high-value trading opportunities. Deliver consistent trading insights, forex analysis, and exclusive member content that strengthens engagement and supports better decision-making across the FXHB community. Share professional market commentary, desk notes, and premium forex updates designed to add value for active traders, funded traders, and members following the FXHB trading desk.",
  },
  content: {
    title: "Blogs & Media",
    description: "Shape and produce long-form forex articles, editorial assets, and visual media for the FXHB platform, with a focus on trading education, market analysis, and brand authority. Develop high-quality written content, platform editorials, and engaging creative media that support FXHB’s presence across forex trading, funded trading, and financial market content.",
  },
  learning: {
    title: "Courses & Files",
    description: "Organize and manage FXHB courses, downloadable trading resources, and structured learning content for members, creating a streamlined educational experience across the platform. Maintain a clear and accessible library of forex education materials, trading guides, premium downloads, and member learning tools designed to support trader development and retention.",
  },
  library: {
    title: "Media Library",
    description: "Browse, upload, and manage the files and media that power the FXHB workspace.",
  },
  settings: {
    title: "Workspace Settings",
    description: "Control admin profile details, workspace setup, and publishing preferences.",
  },
};

const sectionSliderMessages = {
  home: [
    "Use Admin Home as your command center: monitor live output, spot drafts early, and move quickly into the section that needs attention.",
    "FXHB works best when the workspace feels active and current, so keep signals, news, and learning content moving together as one ecosystem.",
    "Better trading content starts with clarity. Keep headlines sharp, publish only the strongest setups, and remove anything that adds confusion.",
  ],
  signals: [
    "Signals CMS is where the desk turns conviction into structure: clear entry, stop, timeframe, and a concise reason traders can trust.",
    "FXHB signal quality improves when every trade idea explains the why, not just the numbers. Strong context builds stronger user confidence.",
    "A better trader respects selectivity. Fewer high-quality setups usually outperform a feed full of rushed or low-conviction ideas.",
  ],
  news: [
    "News & Videos should help members react faster. Prioritize urgency, market relevance, and clean summaries before publishing.",
    "FXHB desk updates work best when written like briefings: what changed, why it matters, and what members should watch next.",
    "Better traders stay informed without drowning in noise. Publish the signal behind the story, not just the headline itself.",
  ],
  content: [
    "Blogs & Media shape the FXHB voice. Use this space for deeper context, evergreen education, and stronger editorial storytelling.",
    "FXHB content performs better when visual assets and written insight reinforce each other instead of competing for attention.",
    "A better trader learns in layers. Use long-form content to explain risk, patience, and process, not only outcomes.",
  ],
  learning: [
    "Courses & Files should feel structured and practical. Organize lessons so members can move from basics to higher-conviction decision making.",
    "FXHB learning content becomes more valuable when files, lessons, and downloads feel connected rather than scattered.",
    "Better traders build systems, not just excitement. Use this section to teach discipline, review habits, and risk management routines.",
  ],
  library: [
    "Media Library keeps the workspace fast. Store only the assets that support publishing quality and remove clutter when it stops serving the team.",
    "FXHB visuals should feel consistent across signals, blogs, and news. A clean library makes the whole brand feel more premium.",
    "Better trading communication is visual too. Clear charts, clean thumbnails, and focused downloads help users absorb information faster.",
  ],
  settings: [
    "Workspace Settings help keep the admin environment clean, recognizable, and ready for daily publishing work.",
    "FXHB trust grows when the admin workspace feels cared for, current, and operationally consistent behind the scenes.",
    "Better traders rely on routine. Use settings and workflow controls to support discipline, security, and repeatable decision making.",
  ],
};

const emptySignalForm = {
  id: "",
  symbol: "",
  market: "Crypto",
  side: "BUY",
  confidence: "80",
  entry: "",
  stop: "",
  tp1: "",
  tp2: "",
  strength: "Medium",
  timeframe: "1H",
  riskLevel: "Medium",
  access: "free",
  publishedAt: "09:00",
  ownerNote: "",
  reason: "",
};

const emptyEditorForm = {
  title: "",
  summary: "",
  body: "",
  category: "Markets",
  access: "free",
  recommended: false,
  imageUrl: "",
  videoUrl: "",
  fileUrl: "",
  fileName: "",
  fileType: "",
  fileSize: "",
};

function toEditorForm(item) {
  return {
    title: item?.title || "",
    summary: item?.summary || "",
    body: item?.body || "",
    category: item?.category || "Markets",
    access: item?.access === "premium" ? "premium" : "free",
    recommended: Boolean(item?.recommended),
    imageUrl: item?.imageUrl || "",
    videoUrl: item?.videoUrl || "",
    fileUrl: item?.fileUrl || "",
    fileName: item?.fileName || "",
    fileType: item?.fileType || "",
    fileSize: item?.fileSize || "",
  };
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

function filterSignals(signals, query) {
  if (!query) return signals;
  const normalized = query.toLowerCase();
  return signals.filter((signal) =>
    [
      signal.symbol,
      signal.market,
      signal.side,
      signal.ownerNote,
      signal.reason,
      signal.access,
      signal.timeframe,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalized)
  );
}

function filterItems(items, query) {
  if (!query) return items;
  const normalized = query.toLowerCase();
  return items.filter((item) =>
    [
      item.title,
      item.summary,
      item.body,
      item.category,
      item.access,
      item.fileName,
      item.fileType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalized)
  );
}

function getOwnerSectionPath(section) {
  return section === "home" ? "/owner/dashboard" : `/owner/dashboard/${section}`;
}

function formatSignalSide(side) {
  if (side === "LONG") return "BUY";
  if (side === "SHORT") return "SELL";
  return side;
}

export default function OwnerAdmin() {
  const { session, logout, updateProfile } = useAuth();
  const pageRef = useRef(null);
  const canvasRef = useRef(null);
  const modalTimeoutRef = useRef(null);
  const navigate = useNavigate();
  const { section: routeSection } = useParams();
  const [signals, setSignals] = useState(() => getOwnerSignals());
  const [content, setContent] = useState(() => getOwnerContent());
  const [signalForm, setSignalForm] = useState(emptySignalForm);
  const [editor, setEditor] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [closingModal, setClosingModal] = useState(null);
  const [editorForm, setEditorForm] = useState(emptyEditorForm);
  const [query, setQuery] = useState("");
  const [libraryView, setLibraryView] = useState("grid");
  const [libraryFilter, setLibraryFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const [adminProfileImage, setAdminProfileImage] = useState(() => session?.avatarUrl || "");
  const [sliderIndex, setSliderIndex] = useState(0);

  usePremiumMotion(pageRef, { delay: 0.18, start: "top 94%" });

  useEffect(() => {
    return subscribeOwnerContent(() => {
      setSignals(getOwnerSignals());
      setContent(getOwnerContent());
    });
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(modalTimeoutRef.current);
    };
  }, []);

  const activeSection = navSections.some((item) => item.key === routeSection)
    ? routeSection
    : "home";

  const userName = session?.name || "FXHB ADMIN";
  const adminAvatarUrl = session?.avatarUrl || adminProfileImage || "";
  const adminInitial = String(userName).trim().slice(0, 1).toUpperCase();
  const currentHero = sectionHeroCopy[activeSection] || sectionHeroCopy.home;
  const currentSliderMessages = sectionSliderMessages[activeSection] || sectionSliderMessages.home;

  useEffect(() => {
    setSliderIndex(0);
  }, [activeSection]);

  const filteredSignals = useMemo(() => filterSignals(signals, query), [signals, query]);
  const filteredContent = useMemo(() => {
    const next = {};
    Object.entries(content).forEach(([key, items]) => {
      next[key] = filterItems(items || [], query);
    });
    return next;
  }, [content, query]);
  const libraryItems = useMemo(() => {
    const contentVersion = content;
    const items = filterItems(getOwnerFileLibrary(), query);
    if (!contentVersion) return items;
    if (libraryFilter === "all") return items;
    return items.filter((item) => item.section === libraryFilter);
  }, [content, libraryFilter, query]);

  const stats = useMemo(
    () => ({
      signals: signals.length,
      publishedSignals: signals.filter((item) => item.published).length,
      news: (content.news || []).length,
      drafts: Object.values(content).flat().filter((item) => item.published === false).length,
      files: (content.files || []).length + getOwnerFileLibrary().filter((item) => item.section !== "files").length,
    }),
    [content, signals]
  );

  const homeDraftItems = useMemo(
    () =>
      Object.entries(content)
        .flatMap(([section, items]) => (items || []).map((item) => ({ ...item, section })))
        .filter((item) => item.published === false)
        .slice(0, 4),
    [content]
  );

  const homeLiveItems = useMemo(
    () =>
      [...signals.filter((item) => item.published).map((item) => ({ ...item, type: "signal" })), ...(content.news || []).filter((item) => item.published).map((item) => ({ ...item, type: "news" })), ...(content.courses || []).filter((item) => item.published).map((item) => ({ ...item, type: "course" }))]
        .slice(0, 5),
    [content, signals]
  );

  useEffect(() => {
    setAdminProfileImage(session?.avatarUrl || "");
  }, [session?.avatarUrl]);

  useEffect(() => {
    if (!currentSliderMessages.length) return undefined;
    const timer = window.setInterval(() => {
      setSliderIndex((current) => (current + 1) % currentSliderMessages.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [currentSliderMessages]);

  function notify(message) {
    setToast(message);
    window.clearTimeout(notify.timeoutId);
    notify.timeoutId = window.setTimeout(() => setToast(null), 2600);
  }

  async function saveAdminProfileImage() {
    try {
      await updateProfile({ name: userName, avatarUrl: adminProfileImage });
      notify("Admin profile image saved");
    } catch (error) {
      notify(error?.message || "Could not save admin profile image.");
    }
  }

  async function removeAdminProfileImage() {
    try {
      await updateProfile({ name: userName, avatarUrl: "" });
      setAdminProfileImage("");
      notify("Admin profile image removed");
    } catch (error) {
      notify(error?.message || "Could not remove admin profile image.");
    }
  }

  function onPickAdminProfileImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAdminProfileImage(String(reader.result || ""));
      notify("Admin profile image ready to save");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function changeSection(section) {
    navigate(getOwnerSectionPath(section));
  }

  function changeSectionAnimated(section, scrollTargetId) {
    changeSection(section);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (scrollTargetId) {
          document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          canvasRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function handleSignalChange(event) {
    const { name, value } = event.target;
    setSignalForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSignalSubmit(event) {
    event.preventDefault();

    const payload = {
      id: signalForm.id || undefined,
      symbol: signalForm.symbol.trim(),
      market: signalForm.market,
      side: signalForm.side,
      confidence: Number(signalForm.confidence),
      entry: Number(signalForm.entry),
      stop: Number(signalForm.stop),
      tps: [Number(signalForm.tp1), Number(signalForm.tp2)].filter(Number.isFinite),
      strength: signalForm.strength,
      timeframe: signalForm.timeframe,
      riskLevel: signalForm.riskLevel,
      access: signalForm.access,
      publishedAt: signalForm.publishedAt.trim() || "09:00",
      ownerNote: signalForm.ownerNote.trim(),
      reason: signalForm.reason.trim(),
      published: true,
    };

    if (!payload.symbol || !Number.isFinite(payload.entry) || !Number.isFinite(payload.stop)) {
      notify("Add a symbol, entry, and stop before publishing.");
      return;
    }

    saveOwnerSignal(payload);
    setSignalForm(emptySignalForm);
    setSignals(getOwnerSignals());
    notify(signalForm.id ? "Signal updated" : "Signal published");
  }

  function handleEditSignal(signal) {
    setSignalForm({
      id: signal.id,
      symbol: signal.symbol,
      market: signal.market,
      side: formatSignalSide(signal.side),
      confidence: String(signal.confidence),
      entry: String(signal.entry),
      stop: String(signal.stop),
      tp1: signal.tps?.[0] != null ? String(signal.tps[0]) : "",
      tp2: signal.tps?.[1] != null ? String(signal.tps[1]) : "",
      strength: signal.strength,
      timeframe: signal.timeframe,
      riskLevel: signal.riskLevel,
      access: signal.access,
      publishedAt: signal.publishedAt,
      ownerNote: signal.ownerNote,
      reason: signal.reason,
    });
    changeSectionAnimated("signals", "ownerSignalForm");
  }

  function openEditor(section, item = null) {
    window.clearTimeout(modalTimeoutRef.current);
    setClosingModal(null);
    setEditor({ section, item });
    setEditorForm(item ? toEditorForm(item) : emptyEditorForm);
  }

  function openViewer(kind, section, item) {
    window.clearTimeout(modalTimeoutRef.current);
    setClosingModal(null);
    setViewer({ kind, section, item });
  }

  function runModalClose(type, onAfterClose) {
    window.clearTimeout(modalTimeoutRef.current);
    setClosingModal(type);
    modalTimeoutRef.current = window.setTimeout(() => {
      if (type === "editor") {
        setEditor(null);
        setEditorForm(emptyEditorForm);
      }
      if (type === "viewer") {
        setViewer(null);
      }
      setClosingModal(null);
      onAfterClose?.();
    }, 240);
  }

  function closeEditor() {
    runModalClose("editor");
  }

  function closeViewer() {
    runModalClose("viewer");
  }

  function handleEditorChange(event) {
    const { name, type, checked, value } = event.target;
    setEditorForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleAssetUpload(field, event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const nextPatch = {
        [field]: dataUrl,
      };

      if (field === "fileUrl") {
        nextPatch.fileName = file.name;
        nextPatch.fileType = file.type || file.name.split(".").pop()?.toUpperCase() || "FILE";
        nextPatch.fileSize = formatSize(file.size);
      }

      setEditorForm((prev) => ({
        ...prev,
        ...nextPatch,
      }));
      notify(`${file.name} attached`);
    } catch (error) {
      notify(error.message || "Could not upload that file.");
    } finally {
      event.target.value = "";
    }
  }

  function saveEditor() {
    if (!editor || !editorForm.title.trim()) {
      notify("Add a title before saving.");
      return;
    }

    const payload = {
      title: editorForm.title.trim(),
      summary: editorForm.summary.trim(),
      body: editorForm.body.trim(),
      category: editorForm.category.trim() || "Markets",
      access: editorForm.access,
      recommended: Boolean(editorForm.recommended),
      imageUrl: editorForm.imageUrl.trim(),
      videoUrl: editorForm.videoUrl.trim(),
      fileUrl: editorForm.fileUrl.trim(),
      fileName: editorForm.fileName.trim(),
      fileType: editorForm.fileType.trim(),
      fileSize: editorForm.fileSize.trim(),
      published: editor.item?.published ?? false,
    };

    if (editor.item?.id) {
      updateOwnerContentItem(editor.section, editor.item.id, payload);
      notify("Content updated");
    } else {
      addOwnerContentItem(editor.section, payload);
      notify(`${sectionConfig[editor.section]?.title || "Content"} created`);
    }

    setContent(getOwnerContent());
    closeEditor();
  }

  function removeCurrentEditorItem() {
    if (!editor?.item?.id) return;
    deleteOwnerContentItem(editor.section, editor.item.id);
    setContent(getOwnerContent());
    closeEditor();
    notify("Item removed");
  }

  function removeSignal(id) {
    deleteOwnerSignal(id);
    setSignals(getOwnerSignals());
    notify("Signal removed");
  }

  function renderSignalManager() {
    return (
      <section className="oaWorkspaceGrid">
        <article className="tvPanel oaPanel oaPanel--signalComposer pgCard signals" data-premium-card id="ownerSignalForm">
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">{signalForm.id ? "Edit Signal" : "Create Signal"}</h3>
              <p className="oaPanelNote">Compose FXHB trading ideas, set access tiers, and publish them to members.</p>
            </div>
            <span className="oaPill">{signalForm.id ? "Editing" : "New draft"}</span>
          </div>

          <form className="oaForm" onSubmit={handleSignalSubmit}>
            <label className="oaField">
              <span>Symbol</span>
              <input className="oaInput" name="symbol" value={signalForm.symbol} onChange={handleSignalChange} placeholder="BTC/USDT" />
            </label>
            <label className="oaField">
              <span>Market</span>
              <select className="oaInput" name="market" value={signalForm.market} onChange={handleSignalChange}>
                <option>Crypto</option>
                <option>Forex</option>
                <option>Stocks</option>
              </select>
            </label>
            <label className="oaField">
              <span>Side</span>
              <select className="oaInput" name="side" value={signalForm.side} onChange={handleSignalChange}>
                <option value="BUY">BUY</option>
                <option value="SHORT">SELL</option>
              </select>
            </label>
            <label className="oaField">
              <span>Access</span>
              <select className="oaInput" name="access" value={signalForm.access} onChange={handleSignalChange}>
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
            </label>
            <label className="oaField">
              <span>Entry</span>
              <input className="oaInput" name="entry" value={signalForm.entry} onChange={handleSignalChange} placeholder="42350" />
            </label>
            <label className="oaField">
              <span>Stop Loss</span>
              <input className="oaInput" name="stop" value={signalForm.stop} onChange={handleSignalChange} placeholder="41000" />
            </label>
            <label className="oaField">
              <span>TP1</span>
              <input className="oaInput" name="tp1" value={signalForm.tp1} onChange={handleSignalChange} placeholder="44500" />
            </label>
            <label className="oaField">
              <span>TP2</span>
              <input className="oaInput" name="tp2" value={signalForm.tp2} onChange={handleSignalChange} placeholder="45200" />
            </label>
            <label className="oaField">
              <span>Confidence %</span>
              <input className="oaInput" name="confidence" value={signalForm.confidence} onChange={handleSignalChange} placeholder="85" />
            </label>
            <label className="oaField">
              <span>Published time</span>
              <input className="oaInput" name="publishedAt" value={signalForm.publishedAt} onChange={handleSignalChange} placeholder="08:30" />
            </label>
            <label className="oaField oaField--full">
              <span>FXHB note</span>
              <input className="oaInput" name="ownerNote" value={signalForm.ownerNote} onChange={handleSignalChange} placeholder="Momentum continuation after range compression." />
            </label>
            <label className="oaField oaField--full">
              <span>Reason / Thesis</span>
              <textarea className="oaInput oaTextarea" name="reason" value={signalForm.reason} onChange={handleSignalChange} placeholder="Explain why this signal is valid." />
            </label>

            <div className="oaFormActions">
              <button className="oaBtn oaBtn--primary" type="submit">
                {signalForm.id ? "Update signal" : "Publish signal"}
              </button>
              <button className="oaBtn" type="button" onClick={() => setSignalForm(emptySignalForm)}>
                Clear
              </button>
            </div>
          </form>
        </article>

        <article className="tvPanel oaPanel oaPanel--signalLibrary pgCard signals" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Signals Library</h3>
              <p className="oaPanelNote">Review published and draft signal ideas, then edit, remove, or unpublish them.</p>
            </div>
            <span className="oaPill">{filteredSignals.length} items</span>
          </div>

          <div className="oaContentTable">
            {filteredSignals.map((signal) => (
              <div className="oaContentRow" key={signal.id}>
                <div className="oaTablePrimary">
                  <strong>{signal.symbol}</strong>
                  <small>{signal.market} • {formatSignalSide(signal.side)} • Entry {signal.entry}</small>
                </div>
                <div className="oaContentFooter">
                  <div className="oaContentBadges">
                    <span className={`oaStatus ${signal.published ? "is-live" : "is-draft"}`}>{signal.published ? "Published" : "Draft"}</span>
                    <span className={`oaBadge ${signal.access}`}>{signal.access}</span>
                  </div>
                  <div className="oaActions oaActions--content">
                    <span className="oaContentHint">{signal.market}</span>
                    <span className="oaContentHint">{formatSignalSide(signal.side)}</span>
                    <span className="oaContentHint">Entry {signal.entry}</span>
                  </div>
                </div>
                <div className="oaActions oaActions--contentButtons">
                  <button className="oaBtn" type="button" onClick={() => openViewer("signal", "signals", signal)}>View</button>
                  <button className="oaBtn" type="button" onClick={() => handleEditSignal(signal)}>Edit</button>
                  <button className="oaBtn" type="button" onClick={() => updateSignalPublishState(signal.id, !signal.published)}>
                    {signal.published ? "Unpublish" : "Publish"}
                  </button>
                  <button className="oaBtn oaBtn--danger" type="button" onClick={() => removeSignal(signal.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    );
  }

  function renderContentGroup(sectionKeys) {
    return (
      <section className="oaWorkspaceGrid">
        {sectionKeys.map((sectionKey) => {
          const items = filteredContent[sectionKey] || [];
          const config = sectionConfig[sectionKey];
          return (
            <article className={`tvPanel oaPanel pgCard ${sectionKey}`} data-premium-card key={sectionKey}>
              <div className="oaSectionHead">
                <div>
                  <h3 className="tvPanelTitle">{config.title}</h3>
                  <p className="oaPanelNote">{config.note}</p>
                </div>
                <div className="oaSectionHeadActions">
                  <span className="oaPill">{items.length} {items.length === 1 ? "item" : "items"}</span>
                  <button className="oaBtn oaBtn--primary" type="button" onClick={() => openEditor(sectionKey)}>
                    {config.createLabel}
                  </button>
                </div>
              </div>

              {items.length ? (
                <div className="oaContentTable">
                  {items.map((item) => (
                    <div className="oaContentRow" key={item.id}>
                      <div className="oaTablePrimary">
                        <strong>{item.title}</strong>
                        <small>
                          {item.category} {item.recommended ? "• FXHB recommended" : ""}
                          {item.videoUrl ? " • Video" : ""}
                          {item.fileUrl ? " • File" : ""}
                        </small>
                      </div>
                      <div className="oaContentFooter">
                        <div className="oaContentBadges">
                          <span className={`oaStatus ${item.published ? "is-live" : "is-draft"}`}>{item.published ? "Published" : "Draft"}</span>
                          <span className={`oaBadge ${item.access}`}>{item.access}</span>
                        </div>
                        <div className="oaActions oaActions--content">
                          {item.recommended ? <span className="oaContentHint">FXHB recommended</span> : null}
                          {item.videoUrl ? <span className="oaContentHint">Video</span> : null}
                          {item.fileUrl ? <span className="oaContentHint">File</span> : null}
                      </div>
                    </div>
                    <div className="oaActions oaActions--contentButtons">
                      <button className="oaBtn" type="button" onClick={() => openViewer("content", sectionKey, item)}>View</button>
                      <button className="oaBtn" type="button" onClick={() => openEditor(sectionKey, item)}>Edit</button>
                      <button className="oaBtn" type="button" onClick={() => toggleOwnerContentPublish(sectionKey, item.id)}>
                        {item.published ? "Unpublish" : "Publish"}
                        </button>
                        <button className="oaBtn oaBtn--danger" type="button" onClick={() => { deleteOwnerContentItem(sectionKey, item.id); setContent(getOwnerContent()); notify("Item removed"); }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="oaEmptyState">
                  <strong>No {config.title.toLowerCase()} yet.</strong>
                  <span>Add your first item to populate this section.</span>
                </div>
              )}
            </article>
          );
        })}
      </section>
    );
  }

  function renderLearningWorkspace() {
    const learningSections = [
      { key: "courses", config: sectionConfig.courses, items: filteredContent.courses || [] },
      { key: "files", config: sectionConfig.files, items: filteredContent.files || [] },
    ];

    return (
      <section className="oaWorkspaceGrid">
        {learningSections.map(({ key, config, items }) => (
          <article className={`tvPanel oaPanel pgCard ${key}`} data-premium-card key={key}>
            <div className="oaSectionHead">
              <div>
                <h3 className="tvPanelTitle">{config.title}</h3>
                <p className="oaPanelNote">{config.note}</p>
              </div>
              <div className="oaSectionHeadActions">
                <span className="oaPill">{items.length} {items.length === 1 ? key.slice(0, -1) : key}</span>
                <button className="oaBtn oaBtn--primary" type="button" onClick={() => openEditor(key)}>
                  {config.createLabel}
                </button>
              </div>
            </div>

            {items.length ? (
              <div className="oaContentTable">
                {items.map((item) => (
                  <div className="oaContentRow" key={item.id}>
                    <div className="oaTablePrimary">
                      <strong>{item.title}</strong>
                      <small>
                        {item.category}
                        {item.fileName ? ` • ${item.fileName}` : ""}
                        {item.fileSize ? ` • ${item.fileSize}` : ""}
                      </small>
                    </div>
                    <div className="oaContentFooter">
                      <div className="oaContentBadges">
                        <span className={`oaStatus ${item.published ? "is-live" : "is-draft"}`}>{item.published ? "Published" : "Draft"}</span>
                        <span className={`oaBadge ${item.access}`}>{item.access}</span>
                      </div>
                      <div className="oaActions oaActions--content">
                        {item.recommended ? <span className="oaContentHint">FXHB recommended</span> : null}
                        {item.fileUrl ? <span className="oaContentHint">Download ready</span> : null}
                        {item.videoUrl ? <span className="oaContentHint">Video lesson</span> : null}
                      </div>
                    </div>
                    <div className="oaActions oaActions--contentButtons">
                      <button className="oaBtn" type="button" onClick={() => openViewer("content", key, item)}>View</button>
                      <button className="oaBtn" type="button" onClick={() => openEditor(key, item)}>Edit</button>
                      <button className="oaBtn" type="button" onClick={() => toggleOwnerContentPublish(key, item.id)}>
                        {item.published ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        className="oaBtn oaBtn--danger"
                        type="button"
                        onClick={() => {
                          deleteOwnerContentItem(key, item.id);
                          setContent(getOwnerContent());
                          notify("Item removed");
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="oaEmptyState">
                <strong>No {config.title.toLowerCase()} yet.</strong>
                <span>Add your first {key === "courses" ? "course" : "file"} to populate this section.</span>
              </div>
            )}
          </article>
        ))}
      </section>
    );
  }

  function renderLibrary() {
    return (
      <section className="oaWorkspaceGrid">
        <article className="tvPanel oaPanel pgCard oaPanel--signalComposer library" data-premium-card>
          <div className="oaSectionHead oaSectionHead--media">
            <div>
              <h3 className="tvPanelTitle">Media Library</h3>
              <p className="oaPanelNote">Browse, upload, filter, and manage every asset in the FXHB workspace from one WordPress-style library.</p>
            </div>
            <div className="oaFormActions">
              <button className="oaBtn oaBtn--primary" type="button" onClick={() => openEditor("files")}>
                Add New
              </button>
            </div>
          </div>

          <div className="oaMediaToolbar">
            <div className="oaMediaViewSwitch" role="tablist" aria-label="Media layout">
              <button
                type="button"
                className={`oaMediaViewBtn ${libraryView === "grid" ? "is-active" : ""}`}
                onClick={() => setLibraryView("grid")}
              >
                Grid
              </button>
              <button
                type="button"
                className={`oaMediaViewBtn ${libraryView === "list" ? "is-active" : ""}`}
                onClick={() => setLibraryView("list")}
              >
                List
              </button>
            </div>

            <div className="oaMediaFilters">
              <select className="oaInput oaMediaSelect" value={libraryFilter} onChange={(event) => setLibraryFilter(event.target.value)}>
                <option value="all">All media items</option>
                <option value="images">Images</option>
                <option value="videos">Videos</option>
                <option value="files">Files</option>
              </select>
              <button className="oaBtn" type="button" onClick={() => openEditor("images")}>
                Upload image
              </button>
              <button className="oaBtn" type="button" onClick={() => openEditor("videos")}>
                Upload video
              </button>
              <button className="oaBtn" type="button" onClick={() => openEditor("files")}>
                Upload file
              </button>
            </div>
          </div>

          <div className={`oaLibraryGrid oaLibraryGrid--${libraryView}`}>
            {libraryItems.map((item) => {
              const sourceItem = (content[item.section] || []).find((entry) => entry.id === item.id.split(":")[1]);
              const previewLabel = item.imageUrl ? "Image" : item.videoUrl ? "Video" : "File";
              return (
                <div className={`oaAssetCard pgCard ${libraryView === "list" ? "oaAssetCard--list" : ""}`} key={item.id}>
                  <div className="oaAssetThumb">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="oaAssetThumbImg" />
                    ) : (
                      <div className="oaAssetIcon">{previewLabel}</div>
                    )}
                    <button className="oaAssetManage" type="button" onClick={() => openEditor(item.section, sourceItem)}>
                      Manage
                    </button>
                  </div>
                  <div className="oaAssetMeta">
                    <strong>{item.title}</strong>
                    <small>{item.fileType || item.category || item.section}</small>
                    <span>{item.fileName || item.fileSize || item.section}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {libraryItems.length === 0 ? (
            <div className="oaEmptyState">
              <strong>No media matched that view.</strong>
              <span>Try another filter, clear the search, or upload a new FXHB asset.</span>
            </div>
          ) : null}
        </article>

        <article className="tvPanel oaPanel pgCard library" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Upload Shortcuts</h3>
              <p className="oaPanelNote">Quick entry points for the most common media tasks in the workspace.</p>
            </div>
          </div>
          <div className="oaUploadGrid">
            <button className="oaUploadCard" type="button" onClick={() => openEditor("images")}>
              <strong>Upload image</strong>
              <span>Add covers, thumbnails, and media artwork.</span>
            </button>
            <button className="oaUploadCard" type="button" onClick={() => openEditor("videos")}>
              <strong>Upload video</strong>
              <span>Attach premium briefings and hosted clips.</span>
            </button>
            <button className="oaUploadCard" type="button" onClick={() => openEditor("files")}>
              <strong>Upload file</strong>
              <span>Store PDFs, workbooks, decks, and downloads.</span>
            </button>
          </div>
        </article>
      </section>
    );
  }

  function renderHome() {
    return (
      <section className="oaWorkspaceGrid">

        <article className="tvPanel oaPanel pgCard home" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Quick Publish</h3>
              <p className="oaPanelNote">Jump directly into the content type you need to create.</p>
            </div>
          </div>
          <div className="oaQuickGrid">
            <button className="oaQuickCard" type="button" onClick={() => changeSectionAnimated("signals", "ownerSignalForm")}>
              <strong>New signal</strong>
              <span>Create and publish a new FXHB trade idea.</span>
            </button>
            <button className="oaQuickCard" type="button" onClick={() => openEditor("news")}>
              <strong>Post FXHB news</strong>
              <span>Publish desk commentary and urgent member updates.</span>
            </button>
            <button className="oaQuickCard" type="button" onClick={() => openEditor("blogs")}>
              <strong>Write a blog</strong>
              <span>Create a long-form article or market breakdown.</span>
            </button>
            <button className="oaQuickCard" type="button" onClick={() => openEditor("files")}>
              <strong>Upload a file</strong>
              <span>Add PDFs, decks, and worksheets to the library.</span>
            </button>
          </div>
        </article>

        <article className="tvPanel oaPanel pgCard home" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Publishing Queue</h3>
              <p className="oaPanelNote">Drafts and unpublished items waiting for review or release.</p>
            </div>
          </div>
          {homeDraftItems.length ? (
            <div className="oaMiniList">
              {homeDraftItems.map((item) => (
                <div className="oaMiniRow pgCard" key={item.id}>
                  <div className="oaRowContent">
                    <span>{item.title}</span>
                    <div className="oaRowMeta">{item.section} • Draft</div>
                  </div>
                  <button className="oaBtn" type="button" onClick={() => openEditor(item.section, item)}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="oaEmptyState">
              <strong>No drafts right now.</strong>
              <span>Your workspace is clear for the moment.</span>
            </div>
          )}
        </article>

        <article className="tvPanel oaPanel pgCard home" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Live Across FXHB</h3>
              <p className="oaPanelNote">A quick view of what members can already see inside the platform.</p>
            </div>
          </div>
          {homeLiveItems.length ? (
            <div className="oaMiniList">
              {homeLiveItems.map((item) => (
                <div className="oaMiniRow pgCard" key={`${item.type || item.section}-${item.id}`}>
                  <div className="oaRowContent">
                    <span>{item.title || item.symbol}</span>
                    <div className="oaRowMeta">
                      {item.type === "signal" ? `Signal • ${item.market}` : `${item.type || item.section} • Published`}
                    </div>
                  </div>
                  <span className="oaPill">{item.type === "signal" ? "Live" : "Published"}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="oaEmptyState">
              <strong>Nothing is live yet.</strong>
              <span>Publish your first signal, news item, or course to populate the workspace.</span>
            </div>
          )}
        </article>
      </section>
    );
  }

  function renderSettings() {
    return (
      <section className="oaWorkspaceGrid">
        <article className="tvPanel oaPanel pgCard settings" data-premium-card>
          <div className="oaSectionHead">
            <div>
              <h3 className="tvPanelTitle">Workspace Settings</h3>
              <p className="oaPanelNote">Admin controls, publishing guidance, and storage notes for the FXHB content team.</p>
            </div>
          </div>
            <div className="oaSettingsGrid">
            <div className="oaSettingCard oaSettingCard--profile">
              <strong>Admin profile image</strong>
              <div className="oaSettingProfile">
                <div className="oaSettingAvatar">
                  {adminAvatarUrl ? <img src={adminAvatarUrl} alt="" className="oaSettingAvatarImg" /> : adminInitial}
                </div>
                <div className="oaSettingProfileBody">
                  <span>This picture is used on the admin home dashboard and workspace header.</span>
                  <label className="oaUploadField oaSettingUpload">
                    <span>Upload image</span>
                    <input type="file" accept="image/*" onChange={onPickAdminProfileImage} />
                  </label>
                  <input
                    className="oaInput"
                    value={adminProfileImage}
                    onChange={(event) => setAdminProfileImage(event.target.value)}
                    placeholder="Paste profile image URL"
                  />
                  <div className="oaActions">
                    <button className="oaBtn oaBtn--primary" type="button" onClick={saveAdminProfileImage}>Save image</button>
                    <button className="oaBtn" type="button" onClick={removeAdminProfileImage}>Remove image</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="oaSettingCard">
              <strong>Primary owner</strong>
              <span>{userName}</span>
            </div>
            <div className="oaSettingCard">
              <strong>Role</strong>
              <span>FXHB ADMIN user</span>
            </div>
            <div className="oaSettingCard">
              <strong>Content sections</strong>
              <span>{Object.keys(content).length} active sections</span>
            </div>
            <div className="oaSettingCard">
              <strong>Stored assets</strong>
              <span>{libraryItems.length} files and media items</span>
            </div>
          </div>
          <div className="oaFormActions">
            <button className="oaBtn" type="button" onClick={logout}>Log out admin</button>
          </div>
        </article>
      </section>
    );
  }

  function renderSection() {
    switch (activeSection) {
      case "signals":
        return renderSignalManager();
      case "news":
        return renderContentGroup(sectionGroups.news);
      case "content":
        return renderContentGroup(sectionGroups.content);
      case "learning":
        return renderLearningWorkspace();
      case "library":
        return renderLibrary();
      case "settings":
        return renderSettings();
      default:
        return renderHome();
    }
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--ownerAdmin pgShell" ref={pageRef}>
        <section className="oaWorkspace">
          <section className="oaCanvas" ref={canvasRef}>
            <header className="oaToolbar tvPanel pgCard" data-premium-hero>
              <div className="oaToolbarCopy">
                <div className="oaEyebrow">FXHB Admin</div>
                <h1 className="oaTitle">{currentHero.title}</h1>
                <p className="oaSub">
                  {currentHero.description}
                </p>
                <div className="oaInfoSlider">
                  <div className="oaInfoSliderLabel">FXHB Guidance</div>
                  <div className="oaInfoSliderCard" key={`${activeSection}-${sliderIndex}`}>
                    <p>{currentSliderMessages[sliderIndex]}</p>
                  </div>
                  <div className="oaInfoSliderDots" aria-hidden="true">
                    {currentSliderMessages.map((_, index) => (
                      <span
                        key={`${activeSection}-dot-${index}`}
                        className={`oaInfoSliderDot ${index === sliderIndex ? "is-active" : ""}`}
                      />
                    ))}
                  </div>
                </div>
                {activeSection === "home" ? (
                  <div className="oaToolbarHighlights">
                    <button className="oaHighlightCard oaHighlightCard--signals" type="button" onClick={() => changeSectionAnimated("signals")}>
                      <span>Live Signals</span>
                      <strong>{stats.publishedSignals}</strong>
                    </button>
                    <button className="oaHighlightCard oaHighlightCard--news" type="button" onClick={() => changeSectionAnimated("news")}>
                      <span>News Posts</span>
                      <strong>{stats.news}</strong>
                    </button>
                    <button className="oaHighlightCard oaHighlightCard--courses" type="button" onClick={() => changeSectionAnimated("learning")}>
                      <span>Courses</span>
                      <strong>{(content.courses || []).length}</strong>
                    </button>
                    <button className="oaHighlightCard oaHighlightCard--drafts" type="button" onClick={() => changeSectionAnimated("content")}>
                      <span>Content Drafts</span>
                      <strong>{stats.drafts}</strong>
                    </button>
                    <button className="oaHighlightCard oaHighlightCard--media" type="button" onClick={() => changeSectionAnimated("library")}>
                      <span>Media Files</span>
                      <strong>{stats.files}</strong>
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="oaToolbarTop">
                <label className="oaSearch">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Zm0-2a8.5 8.5 0 1 0 5.33 15.13l4.02 4.01 1.41-1.41-4.01-4.02A8.5 8.5 0 0 0 10.5 2Z" fill="currentColor" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search signals, blogs, files, or courses"
                  />
                </label>

                <div className="oaToolbarMeta">
                  <div className="oaAdminIdentity">
                    <span className="oaAdminAvatar">
                      {adminAvatarUrl ? <img src={adminAvatarUrl} alt="" className="oaAdminAvatarImg" /> : adminInitial}
                    </span>
                    <div className="oaAdminIdentityBody">
                      <strong>{userName}</strong>
                      <span>Owner account</span>
                    </div>
                  </div>
                  <button className="oaBtn oaBtn--logout" type="button" onClick={logout}>Log out</button>
                </div>
              </div>

            </header>

            <div className="oaSectionStage" key={activeSection}>
              {renderSection()}
            </div>
          </section>
        </section>

        {editor ? (
          <div className={`oaModalOverlay ${closingModal === "editor" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Edit content">
            <div className={`oaModal tvPanel pgCard ${closingModal === "editor" ? "is-closing" : ""}`}>
              <div className="oaSectionHead">
                <div>
                  <h3 className="tvPanelTitle">{editor.item ? "Edit" : "Create"} {sectionConfig[editor.section]?.title || editor.section}</h3>
                  <p className="oaPanelNote">Use text, media, files, and access controls just like a streamlined WordPress editor.</p>
                </div>
                <button className="oaBtn" type="button" onClick={closeEditor}>Close</button>
              </div>

              <div className="oaForm">
                <label className="oaField oaField--full">
                  <span>Title</span>
                  <input className="oaInput" name="title" value={editorForm.title} onChange={handleEditorChange} placeholder="Title" />
                </label>
                <label className="oaField oaField--full">
                  <span>Summary</span>
                  <textarea className="oaInput oaTextarea oaTextarea--short" name="summary" value={editorForm.summary} onChange={handleEditorChange} placeholder="Short summary or teaser" />
                </label>
                <label className="oaField oaField--full">
                  <span>Text / Body</span>
                  <textarea className="oaInput oaTextarea" name="body" value={editorForm.body} onChange={handleEditorChange} placeholder="Main content, lesson notes, or FXHB commentary" />
                </label>
                <label className="oaField">
                  <span>Category</span>
                  <input className="oaInput" name="category" value={editorForm.category} onChange={handleEditorChange} placeholder="Crypto" />
                </label>
                <label className="oaField">
                  <span>Access</span>
                  <select className="oaInput" name="access" value={editorForm.access} onChange={handleEditorChange}>
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </label>

                <label className="oaField oaField--full">
                  <span>Image URL</span>
                  <input className="oaInput" name="imageUrl" value={editorForm.imageUrl} onChange={handleEditorChange} placeholder="https://..." />
                </label>
                <label className="oaUploadField oaField--full">
                  <span>Upload image</span>
                  <input type="file" accept="image/*" onChange={(event) => handleAssetUpload("imageUrl", event)} />
                </label>

                <label className="oaField oaField--full">
                  <span>Video URL</span>
                  <input className="oaInput" name="videoUrl" value={editorForm.videoUrl} onChange={handleEditorChange} placeholder="https://youtube.com/... or hosted video URL" />
                </label>
                <label className="oaUploadField oaField--full">
                  <span>Upload video</span>
                  <input type="file" accept="video/*" onChange={(event) => handleAssetUpload("videoUrl", event)} />
                </label>

                <label className="oaField oaField--full">
                  <span>File / Download URL</span>
                  <input className="oaInput" name="fileUrl" value={editorForm.fileUrl} onChange={handleEditorChange} placeholder="PDF, worksheet, deck, or asset URL" />
                </label>
                <label className="oaUploadField oaField--full">
                  <span>Upload file</span>
                  <input type="file" onChange={(event) => handleAssetUpload("fileUrl", event)} />
                </label>

                {(editorForm.fileName || editorForm.fileType || editorForm.fileSize) ? (
                  <div className="oaAssetSummary oaField--full">
                    <strong>{editorForm.fileName || "Attached file"}</strong>
                    <span>{editorForm.fileType || "FILE"} {editorForm.fileSize ? `• ${editorForm.fileSize}` : ""}</span>
                  </div>
                ) : null}

                <label className="oaCheck">
                  <input type="checkbox" name="recommended" checked={editorForm.recommended} onChange={handleEditorChange} />
                  <span>Mark as FXHB recommended</span>
                </label>
              </div>

              <div className="oaFormActions">
                <button className="oaBtn oaBtn--primary" type="button" onClick={saveEditor}>
                  {editor.item ? "Save changes" : "Create item"}
                </button>
                {editor.item ? (
                  <button className="oaBtn oaBtn--danger" type="button" onClick={removeCurrentEditorItem}>
                    Delete item
                  </button>
                ) : null}
                <button className="oaBtn" type="button" onClick={closeEditor}>Cancel</button>
              </div>
            </div>
          </div>
        ) : null}

        {viewer ? (
          <div className={`oaModalOverlay ${closingModal === "viewer" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="View content">
            <div className={`oaModal tvPanel pgCard ${closingModal === "viewer" ? "is-closing" : ""}`}>
              <div className="oaSectionHead">
                <div>
                  <h3 className="tvPanelTitle">
                    View {viewer.kind === "signal" ? "Signal" : sectionConfig[viewer.section]?.title || viewer.section}
                  </h3>
                  <p className="oaPanelNote">Review the published-facing content before editing, publishing, or removing it.</p>
                </div>
                <button className="oaBtn" type="button" onClick={closeViewer}>Close</button>
              </div>

              {viewer.kind === "signal" ? (
                <div className="oaPreview">
                  <div className="oaPreviewHead">
                    <strong>{viewer.item.symbol}</strong>
                    <div className="oaContentBadges">
                      <span className={`oaStatus ${viewer.item.published ? "is-live" : "is-draft"}`}>{viewer.item.published ? "Published" : "Draft"}</span>
                      <span className={`oaBadge ${viewer.item.access}`}>{viewer.item.access}</span>
                    </div>
                  </div>
                  <div className="oaPreviewMeta">
                    <span>{viewer.item.market}</span>
                    <span>{formatSignalSide(viewer.item.side)}</span>
                    <span>Entry {viewer.item.entry}</span>
                    <span>Stop {viewer.item.stop}</span>
                    <span>{viewer.item.timeframe}</span>
                  </div>
                  {viewer.item.ownerNote ? (
                    <div className="oaPreviewBlock">
                      <span>FXHB Note</span>
                      <p>{viewer.item.ownerNote}</p>
                    </div>
                  ) : null}
                  {viewer.item.reason ? (
                    <div className="oaPreviewBlock">
                      <span>Thesis</span>
                      <p>{viewer.item.reason}</p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="oaPreview">
                  <div className="oaPreviewHead">
                    <strong>{viewer.item.title}</strong>
                    <div className="oaContentBadges">
                      <span className={`oaStatus ${viewer.item.published ? "is-live" : "is-draft"}`}>{viewer.item.published ? "Published" : "Draft"}</span>
                      <span className={`oaBadge ${viewer.item.access}`}>{viewer.item.access}</span>
                    </div>
                  </div>
                  <div className="oaPreviewMeta">
                    <span>{viewer.item.category || "Markets"}</span>
                    {viewer.item.recommended ? <span>FXHB recommended</span> : null}
                    {viewer.item.videoUrl ? <span>Video</span> : null}
                    {viewer.item.fileUrl ? <span>File</span> : null}
                  </div>
                  {viewer.item.imageUrl ? (
                    <div className="oaPreviewImageWrap">
                      <img src={viewer.item.imageUrl} alt="" className="oaPreviewImage" />
                    </div>
                  ) : null}
                  {viewer.item.summary ? (
                    <div className="oaPreviewBlock">
                      <span>Summary</span>
                      <p>{viewer.item.summary}</p>
                    </div>
                  ) : null}
                  {viewer.item.body ? (
                    <div className="oaPreviewBlock">
                      <span>Body</span>
                      <p>{viewer.item.body}</p>
                    </div>
                  ) : null}
                  {(viewer.item.fileName || viewer.item.fileType || viewer.item.fileSize) ? (
                    <div className="oaAssetSummary">
                      <strong>{viewer.item.fileName || "Attached file"}</strong>
                      <span>{viewer.item.fileType || "FILE"}{viewer.item.fileSize ? ` • ${viewer.item.fileSize}` : ""}</span>
                    </div>
                  ) : null}
                </div>
              )}

              <div className="oaFormActions">
                <button className="oaBtn" type="button" onClick={() => {
                  runModalClose("viewer", () => {
                    if (viewer.kind === "signal") {
                      handleEditSignal(viewer.item);
                    } else {
                      openEditor(viewer.section, viewer.item);
                    }
                  });
                }}>
                  Edit
                </button>
                <button className="oaBtn" type="button" onClick={closeViewer}>Done</button>
              </div>
            </div>
          </div>
        ) : null}

        {toast ? <div className="oaToast">{toast}</div> : null}
      </main>
    </div>
  );
}
