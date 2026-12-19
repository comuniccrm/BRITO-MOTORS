import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  Upload,
  Trash2,
  Smartphone,
  Layout,
  Type,
  Image as ImageIcon,
  Video,
  Link2,
  ExternalLink,
  Check,
  AlertCircle,
  Sparkles,
  Users,
  MapPin,
  Loader2,
  Globe
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getInstagramEmbedUrl } from '../../lib/media';
import { HERO_FONTS, ensureGoogleFontsLoaded, getHeroFontFamily, getHeroFontMeta } from '../../lib/fonts';

const DEFAULT_STATE = {
  logo_url: '',
  logo_url_mobile: '',
  logo_size: '1.3',
  logo_size_mobile: '0.7',
  favicon_url: '',
  hero_bg: '',
  hero_font: 'Montserrat',
  hero_text_1: '',
  hero_text_1_size: '1',
  hero_text_1_color: '#ddc131',
  hero_text_2: '',
  hero_text_2_size: '1',
  hero_text_2_color: '#ffffff',
  hero_text_3: '',
  hero_text_3_size: '1.1',
  hero_text_3_color: '#dabb4e',
  banner_url_mobile: '',
  whatsapp_number: '',
  primary_color: '#D4AF37',
  footer_text: '',
  cliente_1_foto: '',
  cliente_1_media_type: 'foto',
  cliente_1_video_url: '',
  cliente_1_instagram_url: '',
  cliente_1_nome: '',
  cliente_1_titulo: '',
  cliente_2_foto: '',
  cliente_2_media_type: 'foto',
  cliente_2_video_url: '',
  cliente_2_instagram_url: '',
  cliente_2_nome: '',
  cliente_2_titulo: '',
  cliente_3_foto: '',
  cliente_3_media_type: 'foto',
  cliente_3_video_url: '',
  cliente_3_instagram_url: '',
  cliente_3_nome: '',
  cliente_3_titulo: '',
  contact_address: '',
  contact_instagram: '',
  contact_facebook: '',
  contact_email: '',
  map_iframe_url: ''
};

const TABS = [
  { id: 'identidade', label: 'Identidade & Logos', Icon: Layout },
  { id: 'hero', label: 'Banner & Textos', Icon: Sparkles },
  { id: 'clientes', label: 'Clientes Satisfeitos', Icon: Users },
  { id: 'contato', label: 'Contato & Mapa', Icon: MapPin },
];

const SiteSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [activeSection, setActiveSection] = useState('identidade');
  const [settings, setSettings] = useState(DEFAULT_STATE);
  const [isDirty, setIsDirty] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    ensureGoogleFontsLoaded();
    fetchSettings();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error) throw error;

      if (data && data.length > 0) {
        const settingsObj = {};
        data.forEach(item => {
          settingsObj[item.key] = item.value ?? '';
        });
        setSettings(prev => ({ ...prev, ...settingsObj }));
      }
      setIsDirty(false);
    } catch (error) {
      console.error('Error fetching settings:', error);
      showToast('error', 'Não foi possível carregar as configurações.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleFileUpload = async (e, key, options = {}) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';

    try {
      setSaving(true);
      setUploadingKey(key);
      const rawExt = file.name.includes('.') ? file.name.split('.').pop() : (options.isVideo ? 'mp4' : 'jpg');
      const fileExt = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '');
      const fileName = `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
      const filePath = `settings/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true, contentType: file.type || undefined });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setSettings(prev => ({
        ...prev,
        [key]: publicUrl,
        ...(options.extraUpdates || {})
      }));
      setIsDirty(true);
      showToast('success', options.isVideo ? 'Vídeo enviado! Clique em Salvar Alterações.' : 'Imagem enviada! Clique em Salvar Alterações.');
    } catch (error) {
      console.error('Error uploading file:', error);
      showToast(
        'error',
        options.isVideo
          ? `Erro ao enviar vídeo: ${error.message || 'use MP4 até 50MB.'}`
          : `Erro ao enviar imagem: ${error.message || 'tente novamente.'}`
      );
    } finally {
      setSaving(false);
      setUploadingKey('');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const upsertData = Object.entries(settings).map(([key, value]) => ({
        key,
        value: value == null ? '' : String(value)
      }));

      const { error } = await supabase
        .from('site_settings')
        .upsert(upsertData, { onConflict: 'key' });

      if (error) throw error;
      setIsDirty(false);
      showToast('success', 'Configurações salvas e publicadas no site!');
    } catch (error) {
      console.error('Error saving settings:', error);
      showToast('error', `Erro ao salvar: ${error.message || 'tente novamente.'}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
        <span>Carregando configurações...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Sticky Top Action Bar */}
      <div className="admin-header">
        <div className="admin-header-title-wrap">
          <h1>Configurações do Site</h1>
          <p className="admin-header-subtitle">Personalize identidade visual, banner, depoimentos e canais de contato</p>
        </div>

        <div className="admin-header-actions">
          {isDirty ? (
            <span className="adm-status-pill dirty">
              <AlertCircle size={13} /> Alterações não salvas
            </span>
          ) : (
            <span className="adm-status-pill saved">
              <Check size={13} /> Tudo salvo
            </span>
          )}
          <button
            type="button"
            className="admin-btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
            <span>{saving ? 'Salvando...' : 'Salvar Alterações'}</span>
          </button>
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="adm-tabs" role="tablist" aria-label="Seções de configuração">
        {TABS.map(({ id, label, Icon }) => (
          <button
            type="button"
            key={id}
            role="tab"
            aria-selected={activeSection === id}
            onClick={() => setActiveSection(id)}
            className={`adm-tab ${activeSection === id ? 'active' : ''}`}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: IDENTIDADE & LOGOS */}
      {activeSection === 'identidade' && (
        <>
          <div className="adm-card">
            <div className="adm-card-head">
              <div className="adm-card-icon"><Layout size={20} /></div>
              <div>
                <h2 className="adm-card-title">Logotipos e Favicon</h2>
                <p className="adm-card-desc">Envie suas logos em PNG transparente para melhor acabamento no tema escuro.</p>
              </div>
            </div>

            <div className="adm-grid-3">
              {/* Desktop Logo */}
              <div className="adm-upload-box">
                <label className="adm-label" style={{ marginBottom: 0 }}>Logo Principal (Desktop)</label>
                <div className="adm-preview-frame">
                  {settings.logo_url ? (
                    <img src={settings.logo_url} alt="Logo Desktop" />
                  ) : (
                    <span className="adm-preview-empty"><ImageIcon size={16} /> Sem logo</span>
                  )}
                </div>
                <div className="adm-input-row">
                  <input
                    className="adm-input"
                    value={settings.logo_url || ''}
                    onChange={e => handleChange('logo_url', e.target.value)}
                    placeholder="URL da logo..."
                  />
                  <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'logo_url' ? '...' : 'Enviar'}</span>
                    <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, 'logo_url')} />
                  </label>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Escala da logo no desktop</label>
                  <div className="adm-scale-row">
                    <input
                      type="range"
                      min="0.5"
                      max="2.2"
                      step="0.05"
                      className="adm-range"
                      value={settings.logo_size || '1.3'}
                      onChange={e => handleChange('logo_size', e.target.value)}
                    />
                    <span className="adm-scale-badge">{Number(settings.logo_size || 1).toFixed(2)}x</span>
                  </div>
                </div>
              </div>

              {/* Mobile Logo */}
              <div className="adm-upload-box">
                <label className="adm-label" style={{ marginBottom: 0 }}>Logo Mobile (Celular)</label>
                <div className="adm-preview-frame">
                  {settings.logo_url_mobile ? (
                    <img src={settings.logo_url_mobile} alt="Logo Mobile" />
                  ) : (
                    <span className="adm-preview-empty"><Smartphone size={16} /> Sem logo mobile</span>
                  )}
                </div>
                <div className="adm-input-row">
                  <input
                    className="adm-input"
                    value={settings.logo_url_mobile || ''}
                    onChange={e => handleChange('logo_url_mobile', e.target.value)}
                    placeholder="URL da logo..."
                  />
                  <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'logo_url_mobile' ? '...' : 'Enviar'}</span>
                    <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, 'logo_url_mobile')} />
                  </label>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Escala da logo no celular</label>
                  <div className="adm-scale-row">
                    <input
                      type="range"
                      min="0.4"
                      max="1.8"
                      step="0.05"
                      className="adm-range"
                      value={settings.logo_size_mobile || '0.7'}
                      onChange={e => handleChange('logo_size_mobile', e.target.value)}
                    />
                    <span className="adm-scale-badge">{Number(settings.logo_size_mobile || 0.7).toFixed(2)}x</span>
                  </div>
                </div>
              </div>

              {/* Favicon */}
              <div className="adm-upload-box">
                <label className="adm-label" style={{ marginBottom: 0 }}>Favicon (Ícone da Aba)</label>
                <div className="adm-preview-frame">
                  {settings.favicon_url ? (
                    <img src={settings.favicon_url} alt="Favicon" style={{ maxWidth: '64px', maxHeight: '64px' }} />
                  ) : (
                    <span className="adm-preview-empty"><Globe size={16} /> Sem ícone</span>
                  )}
                </div>
                <div className="adm-input-row">
                  <input
                    className="adm-input"
                    value={settings.favicon_url || ''}
                    onChange={e => handleChange('favicon_url', e.target.value)}
                    placeholder="URL do favicon..."
                  />
                  <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'favicon_url' ? '...' : 'Enviar'}</span>
                    <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, 'favicon_url')} />
                  </label>
                </div>
                <p className="adm-hint">Recomendado: imagem quadrada (PNG 64×64 ou 128×128). Também usada nos vídeos do Instagram.</p>
              </div>
            </div>
          </div>

          <div className="adm-card">
            <div className="adm-card-head">
              <div className="adm-card-icon"><Sparkles size={20} /></div>
              <div>
                <h2 className="adm-card-title">Cor Principal e Nome do Site</h2>
                <p className="adm-card-desc">Define o dourado/destaque utilizado nos botões, detalhes e painel.</p>
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label className="adm-label">Nome da Loja</label>
                <input
                  className="adm-input"
                  value={settings.site_name || ''}
                  onChange={e => handleChange('site_name', e.target.value)}
                  placeholder="Ex: Brito Motors"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">Cor de Destaque</label>
                <div className="adm-color-picker">
                  <input
                    type="color"
                    value={settings.primary_color || '#D4AF37'}
                    onChange={e => handleChange('primary_color', e.target.value)}
                  />
                  <span className="adm-color-hex">{settings.primary_color || '#D4AF37'}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: BANNER & TEXTOS */}
      {activeSection === 'hero' && (
        <>
          <div className="adm-card">
            <div className="adm-card-head">
              <div className="adm-card-icon"><ImageIcon size={20} /></div>
              <div>
                <h2 className="adm-card-title">Fundos do Banner Principal (Hero)</h2>
                <p className="adm-card-desc">Configure uma imagem para desktop e outra específica para celular (opcional).</p>
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-upload-box">
                <label className="adm-label" style={{ marginBottom: 0 }}>Banner Desktop</label>
                <div className="adm-preview-frame banner">
                  {settings.hero_bg ? (
                    <img src={settings.hero_bg} alt="Banner Desktop" />
                  ) : (
                    <span className="adm-preview-empty"><ImageIcon size={18} /> Nenhuma imagem definida</span>
                  )}
                </div>
                <div className="adm-input-row">
                  <input
                    className="adm-input"
                    value={settings.hero_bg || ''}
                    onChange={e => handleChange('hero_bg', e.target.value)}
                    placeholder="URL da imagem..."
                  />
                  <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'hero_bg' ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, 'hero_bg')} />
                  </label>
                </div>
              </div>

              <div className="adm-upload-box">
                <label className="adm-label" style={{ marginBottom: 0 }}>Banner Mobile (Celular)</label>
                <div className="adm-preview-frame banner">
                  {settings.banner_url_mobile ? (
                    <img src={settings.banner_url_mobile} alt="Banner Mobile" />
                  ) : (
                    <span className="adm-preview-empty"><Smartphone size={18} /> Usando banner desktop</span>
                  )}
                </div>
                <div className="adm-input-row">
                  <input
                    className="adm-input"
                    value={settings.banner_url_mobile || ''}
                    onChange={e => handleChange('banner_url_mobile', e.target.value)}
                    placeholder="URL do banner mobile..."
                  />
                  <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                    <Upload size={15} />
                    <span>{uploadingKey === 'banner_url_mobile' ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, 'banner_url_mobile')} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="adm-card">
            <div className="adm-card-head">
              <div className="adm-card-icon"><Type size={20} /></div>
              <div>
                <h2 className="adm-card-title">Frases Dinâmicas do Banner</h2>
                <p className="adm-card-desc">Essas palavras se alternam automaticamente com efeito animado sobre a capa.</p>
              </div>
            </div>

            {/* Live Preview */}
            <div className="adm-hero-live-preview">
              {settings.hero_bg && (
                <div className="adm-hero-live-bg" style={{ backgroundImage: `url(${settings.hero_bg})` }} />
              )}
              {[1, 2, 3].map(n => {
                const txt = settings[`hero_text_${n}`];
                if (!txt) return null;
                const fontMeta = getHeroFontMeta(settings.hero_font);
                return (
                  <span
                    key={n}
                    className="adm-hero-live-word"
                    style={{
                      color: settings[`hero_text_${n}_color`] || '#fff',
                      fontFamily: getHeroFontFamily(settings.hero_font),
                      fontWeight: fontMeta.weight,
                      letterSpacing: fontMeta.tracking,
                      fontSize: `${Math.min(1.9, Math.max(0.95, Number(settings[`hero_text_${n}_size`] || 1) * 1.35))}rem`
                    }}
                  >
                    {txt}
                  </span>
                );
              })}
              {!settings.hero_text_1 && !settings.hero_text_2 && !settings.hero_text_3 && (
                <span className="adm-preview-empty" style={{ position: 'relative', zIndex: 2 }}>
                  Digite uma frase abaixo para pré-visualizar
                </span>
              )}
            </div>

            {/* Font Picker */}
            <div className="adm-font-section">
              <div className="adm-font-section-head">
                <label className="adm-label" style={{ marginBottom: 0 }}>Fonte do Título do Banner</label>
                <span className="adm-font-current">
                  Selecionada: <strong>{getHeroFontMeta(settings.hero_font).label}</strong>
                </span>
              </div>
              <div className="adm-font-grid" role="radiogroup" aria-label="Escolher fonte do título">
                {HERO_FONTS.map(font => {
                  const active = (settings.hero_font || 'Montserrat') === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleChange('hero_font', font.id)}
                      className={`adm-font-card ${active ? 'active' : ''}`}
                    >
                      <span
                        className="adm-font-sample"
                        style={{
                          fontFamily: getHeroFontFamily(font.id),
                          fontWeight: font.weight
                        }}
                      >
                        {font.sample}
                      </span>
                      <span className="adm-font-meta">
                        <span className="adm-font-name">{font.label}</span>
                        <span className="adm-font-style">{font.style}</span>
                      </span>
                      {active && (
                        <span className="adm-font-check" aria-hidden="true">
                          <Check size={12} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {[1, 2, 3].map(n => (
              <div key={n} className="adm-phrase-row">
                <div className="adm-field">
                  <label className="adm-label">Frase {n}</label>
                  <input
                    className="adm-input"
                    value={settings[`hero_text_${n}`] || ''}
                    onChange={e => handleChange(`hero_text_${n}`, e.target.value)}
                    placeholder={`Ex: ${n === 1 ? 'QUALIDADE' : n === 2 ? 'PROCEDÊNCIA' : 'PREÇO JUSTO'}`}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Escala</label>
                  <div className="adm-scale-row">
                    <input
                      type="range"
                      min="0.6"
                      max="1.6"
                      step="0.05"
                      className="adm-range"
                      value={settings[`hero_text_${n}_size`] || '1'}
                      onChange={e => handleChange(`hero_text_${n}_size`, e.target.value)}
                    />
                    <span className="adm-scale-badge">{Number(settings[`hero_text_${n}_size`] || 1).toFixed(1)}x</span>
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Cor</label>
                  <div className="adm-color-picker">
                    <input
                      type="color"
                      value={settings[`hero_text_${n}_color`] || '#ffffff'}
                      onChange={e => handleChange(`hero_text_${n}_color`, e.target.value)}
                    />
                    <span className="adm-color-hex">{settings[`hero_text_${n}_color`] || '#FFFFFF'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* TAB 3: CLIENTES SATISFEITOS */}
      {activeSection === 'clientes' && (
        <div className="adm-card">
          <div className="adm-card-head">
            <div className="adm-card-icon"><Users size={20} /></div>
            <div>
              <h2 className="adm-card-title">Clientes Satisfeitos</h2>
              <p className="adm-card-desc">Exiba fotos, vídeos enviados direto para o site ou Reels do Instagram nos 3 cards de destaque.</p>
            </div>
          </div>

          {[1, 2, 3].map(num => {
            const mediaType = settings[`cliente_${num}_media_type`] || 'foto';
            const videoUrl = settings[`cliente_${num}_video_url`] || '';
            const instagramUrl = settings[`cliente_${num}_instagram_url`] || '';
            const instagramEmbedUrl = getInstagramEmbedUrl(instagramUrl);
            const isUploadingVideo = uploadingKey === `cliente_${num}_video_url`;
            const isUploadingPhoto = uploadingKey === `cliente_${num}_foto`;

            return (
              <div key={num} className="adm-client-card">
                <div className="adm-client-card-head">
                  <div className="adm-client-badge">
                    <span className="adm-client-num">{num}</span>
                    <span>Cliente {num}</span>
                  </div>

                  <div className="adm-segmented">
                    {[
                      { id: 'foto', label: 'Foto', Icon: ImageIcon },
                      { id: 'video', label: 'Vídeo (Upload)', Icon: Video },
                      { id: 'instagram', label: 'Instagram', Icon: Link2 },
                    ].map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleChange(`cliente_${num}_media_type`, id)}
                        className={`adm-segment-btn ${mediaType === id ? 'active' : ''}`}
                      >
                        <Icon size={14} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="adm-grid-2" style={{ marginBottom: '16px' }}>
                  <div className="adm-field">
                    <label className="adm-label">Nome (opcional)</label>
                    <input
                      className="adm-input"
                      value={settings[`cliente_${num}_nome`] || ''}
                      onChange={e => handleChange(`cliente_${num}_nome`, e.target.value)}
                      placeholder="Ex: João Silva"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Título / Veículo (opcional)</label>
                    <input
                      className="adm-input"
                      value={settings[`cliente_${num}_titulo`] || ''}
                      onChange={e => handleChange(`cliente_${num}_titulo`, e.target.value)}
                      placeholder="Ex: Proprietário de Hilux SW4"
                    />
                  </div>
                </div>

                {/* Foto / Capa */}
                <div className="adm-field">
                  <label className="adm-label">
                    {mediaType === 'video' ? 'Foto de Capa do Vídeo (opcional)' : mediaType === 'instagram' ? 'Foto Reserva (opcional)' : 'Foto do Cliente'}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {settings[`cliente_${num}_foto`] && (
                      <img
                        src={settings[`cliente_${num}_foto`]}
                        alt={`Cliente ${num}`}
                        style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--adm-gold)', flexShrink: 0 }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <input
                        className="adm-input"
                        value={settings[`cliente_${num}_foto`] || ''}
                        onChange={e => handleChange(`cliente_${num}_foto`, e.target.value)}
                        placeholder="URL da imagem ou faça upload"
                      />
                    </div>
                    <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                      <Upload size={15} />
                      <span>{isUploadingPhoto ? 'Enviando...' : 'Upload Foto'}</span>
                      <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, `cliente_${num}_foto`)} />
                    </label>
                  </div>
                </div>

                {/* Vídeo Upload */}
                {mediaType === 'video' && (
                  <div className="adm-media-panel">
                    <label className="adm-label">Vídeo do Cliente (MP4, WebM ou MOV)</label>
                    <div className="adm-input-row" style={{ flexWrap: 'wrap' }}>
                      <input
                        className="adm-input"
                        value={videoUrl}
                        onChange={e => handleChange(`cliente_${num}_video_url`, e.target.value)}
                        placeholder="Faça upload do vídeo ou cole o link direto (.mp4)"
                        style={{ minWidth: '220px' }}
                      />
                      <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer' }}>
                        <Upload size={15} />
                        <span>{isUploadingVideo ? 'Enviando...' : 'Upload Vídeo'}</span>
                        <input
                          type="file"
                          accept="video/*"
                          hidden
                          disabled={saving}
                          onChange={e =>
                            handleFileUpload(e, `cliente_${num}_video_url`, {
                              isVideo: true,
                              extraUpdates: { [`cliente_${num}_media_type`]: 'video' }
                            })
                          }
                        />
                      </label>
                      {videoUrl && (
                        <button
                          type="button"
                          onClick={() => handleChange(`cliente_${num}_video_url`, '')}
                          className="admin-btn-danger"
                          title="Remover vídeo"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                    {videoUrl && (
                      <div style={{ marginTop: '14px', maxWidth: '220px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--adm-border-strong)', background: '#000' }}>
                        <video
                          src={videoUrl}
                          poster={settings[`cliente_${num}_foto`] || undefined}
                          controls
                          playsInline
                          muted
                          preload="metadata"
                          style={{ width: '100%', display: 'block', aspectRatio: '9 / 16', objectFit: 'cover' }}
                        />
                      </div>
                    )}
                    <p className="adm-hint">Lembre-se de clicar em <strong>Salvar Alterações</strong> no topo para publicar no site.</p>
                  </div>
                )}

                {/* Instagram */}
                {mediaType === 'instagram' && (
                  <div className="adm-media-panel">
                    <label className="adm-label">Link do Vídeo no Instagram (Reel, Post ou TV)</label>
                    <div className="adm-input-row" style={{ flexWrap: 'wrap' }}>
                      <input
                        className="adm-input"
                        value={instagramUrl}
                        onChange={e => handleChange(`cliente_${num}_instagram_url`, e.target.value)}
                        placeholder="https://www.instagram.com/reel/CODIGO/"
                        style={{ minWidth: '220px' }}
                      />
                      {instagramUrl && (
                        <>
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn-secondary"
                          >
                            <ExternalLink size={15} /> Abrir
                          </a>
                          <button
                            type="button"
                            onClick={() => handleChange(`cliente_${num}_instagram_url`, '')}
                            className="admin-btn-danger"
                            title="Remover link"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>

                    {instagramUrl && !instagramEmbedUrl && (
                      <p className="adm-hint" style={{ color: '#fbbf24' }}>
                        Link inválido. Cole a URL completa de um Reel, Post ou TV do Instagram.
                      </p>
                    )}

                    {instagramEmbedUrl && (
                      <div style={{ marginTop: '14px' }}>
                        <p className="adm-hint" style={{ color: '#4ade80', marginBottom: '10px', marginTop: 0 }}>
                          Link válido! Pré-visualização abaixo.
                        </p>
                        <div style={{ maxWidth: '280px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--adm-border-strong)', background: '#000' }}>
                          <iframe
                            src={instagramEmbedUrl}
                            title={`Instagram Cliente ${num}`}
                            loading="lazy"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            style={{ width: '100%', height: '380px', border: 0, display: 'block', background: '#000' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: CONTATO & MAPA */}
      {activeSection === 'contato' && (
        <div className="adm-card">
          <div className="adm-card-head">
            <div className="adm-card-icon"><MapPin size={20} /></div>
            <div>
              <h2 className="adm-card-title">Contato, Redes Sociais e Mapa</h2>
              <p className="adm-card-desc">Informações usadas nos botões de WhatsApp, simulação, rodapé e localização.</p>
            </div>
          </div>

          <div className="adm-grid-2" style={{ marginBottom: '18px' }}>
            <div className="adm-field">
              <label className="adm-label">WhatsApp (somente números com DDI + DDD)</label>
              <input
                className="adm-input"
                value={settings.whatsapp_number || ''}
                onChange={e => handleChange('whatsapp_number', e.target.value)}
                placeholder="Ex: 5567984099939"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">E-mail de Contato</label>
              <input
                className="adm-input"
                type="email"
                value={settings.contact_email || ''}
                onChange={e => handleChange('contact_email', e.target.value)}
                placeholder="contato@britomotors.com.br"
              />
            </div>
          </div>

          <div className="adm-grid-2" style={{ marginBottom: '18px' }}>
            <div className="adm-field">
              <label className="adm-label">Link do Instagram</label>
              <input
                className="adm-input"
                value={settings.contact_instagram || ''}
                onChange={e => handleChange('contact_instagram', e.target.value)}
                placeholder="https://www.instagram.com/britomotors.ms/"
              />
              <p className="adm-hint">O @ exibido sobre os vídeos de clientes é extraído automaticamente desse link.</p>
            </div>
            <div className="adm-field">
              <label className="adm-label">Link do Facebook</label>
              <input
                className="adm-input"
                value={settings.contact_facebook || ''}
                onChange={e => handleChange('contact_facebook', e.target.value)}
                placeholder="https://facebook.com/..."
              />
            </div>
          </div>

          <div className="adm-grid-2" style={{ marginBottom: '18px' }}>
            <div className="adm-field">
              <label className="adm-label">Endereço Físico</label>
              <input
                className="adm-input"
                value={settings.contact_address || ''}
                onChange={e => handleChange('contact_address', e.target.value)}
                placeholder="Av. Bandeirantes, 1646 - Campo Grande - MS"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Texto do Rodapé (opcional)</label>
              <input
                className="adm-input"
                value={settings.footer_text || ''}
                onChange={e => handleChange('footer_text', e.target.value)}
                placeholder="Texto adicional no rodapé"
              />
            </div>
          </div>

          <div className="adm-field">
            <label className="adm-label">Localização no Mapa</label>
            <input
              className="adm-input"
              value={settings.map_iframe_url || ''}
              onChange={e => handleChange('map_iframe_url', e.target.value)}
              placeholder="Cole o código iframe do Google Maps, link ou endereço da loja"
            />
            <p className="adm-hint">Aceita link do Google Maps, código &lt;iframe&gt; completo ou apenas o endereço/nome da loja.</p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`adm-toast ${toast.type}`} role="status">
          {toast.type === 'success' ? <Check size={17} /> : <AlertCircle size={17} />}
          <span>{toast.message}</span>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default SiteSettings;
