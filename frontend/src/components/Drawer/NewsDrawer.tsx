import { useState, useEffect } from "react";
import {
  Drawer,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Stack,
} from "@mui/material";
import { Close, Save, Delete } from "@mui/icons-material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import axios from "axios";
import moment, { type Moment } from "moment";
import { useNewsDrawerStore } from "../../states/Drawers/newsState";
import Editor from "@monaco-editor/react";

interface NewsDrawerProps {
  onRefresh: () => void;
}

interface NewsForm {
  id?: number;
  title: string;
  content: string;
  date: Moment | null;
}

function NewsDrawer({ onRefresh }: NewsDrawerProps) {
  const { newsID, setNewsID } = useNewsDrawerStore();
  const [form, setForm] = useState<NewsForm>({
    title: "",
    content: "",
    date: moment(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOpen = newsID !== null;
  const isCreating = newsID === -1;
  const isEditing = newsID !== null && newsID !== -1;

  // Reset form when drawer opens/closes
  useEffect(() => {
    if (isOpen) {
      if (isCreating) {
        setForm({
          title: "",
          content: "",
          date: moment(),
        });
      } else if (isEditing) {
        fetchNewsItem(newsID);
      }
      setError(null);
    }
  }, [newsID, isOpen, isCreating, isEditing]);

  const fetchNewsItem = async (id: number) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`/api/news/${id}`, {
        headers: { Authorization: token },
      });

      const newsItem = response.data;
      setForm({
        id: newsItem.id,
        title: newsItem.title,
        content: newsItem.content,
        date: moment(newsItem.date),
      });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
      setError("Failed to fetch news item");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setNewsID(null);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.content.trim() || !form.date) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      const payload = {
        ...(form.id && { id: form.id }),
        title: form.title.trim(),
        content: form.content.trim(),
        date: form.date.toISOString(),
      };

      await axios.post("/api/news/upsert", payload, {
        headers: { Authorization: token },
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to save news item";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !form.id ||
      !window.confirm("Are you sure you want to delete this news item?")
    ) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      await axios.delete(`/api/news/${form.id}`, {
        headers: { Authorization: token },
      });

      onRefresh();
      handleClose();
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to delete news item";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange =
    (field: keyof NewsForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleDateChange = (value: Moment | null) => {
    setForm((prev) => ({
      ...prev,
      date: value,
    }));
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", xl: 1200 },
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Box
          sx={{
            p: (theme) => theme.spacing(2),
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            {isCreating ? "Create News" : "Edit News"}
          </Typography>
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{ ml: (theme) => theme.spacing(1) }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: "auto" }}>
          {loading && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              sx={{ py: (theme) => theme.spacing(4) }}
            >
              <CircularProgress />
            </Box>
          )}

          {!loading && (
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              {error && (
                <Alert
                  severity="error"
                  sx={{ mb: (theme) => theme.spacing(2) }}
                >
                  {error}
                </Alert>
              )}

              <Stack spacing={2}>
                {/* ID Field (disabled for editing) */}
                {isEditing && (
                  <TextField
                    label="ID"
                    value={form.id || ""}
                    disabled
                    fullWidth
                    variant="outlined"
                  />
                )}
                {/* Title Field */}
                <TextField
                  label="Title"
                  value={form.title}
                  onChange={handleInputChange("title")}
                  fullWidth
                  required
                  variant="outlined"
                  placeholder="Enter news title (max 32 characters)"
                />

                {/* Date Time Picker */}
                <DateTimePicker
                  label="Date & Time"
                  value={form.date}
                  onChange={handleDateChange}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      variant: "outlined",
                    },
                  }}
                  format="DD.MM.YYYY HH:mm"
                  ampm={false}
                />

                {/* Content Field */}
                <Typography variant="subtitle1" fontWeight={600}>
                  Content
                </Typography>
                <Box
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1,
                    overflow: "hidden",
                  }}
                >
                  <Editor
                    height="400px"
                    defaultLanguage="html"
                    defaultValue={form.content}
                    onChange={(value) => {
                      setForm((prev) => ({ ...prev, content: value || "" }));
                    }}
                    theme="vs-dark"
                  />
                </Box>

                <Button
                  size="small"
                  variant="text"
                  sx={{ alignSelf: "flex-start" }}
                  onClick={openEditingGuideWindow}
                >
                  Show Editing Guide
                </Button>
              </Stack>
            </Box>
          )}
        </Box>

        {/* Footer */}
        {!loading && (
          <>
            <Divider />
            <Box sx={{ p: (theme) => theme.spacing(2) }}>
              <Stack direction="row" spacing={2} justifyContent="space-between">
                <Box>
                  {isEditing && (
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={handleDelete}
                      disabled={loading}
                    >
                      Delete
                    </Button>
                  )}
                </Box>

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="outlined"
                    onClick={handleClose}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {isCreating ? "Create" : "Save"}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}

export default NewsDrawer;

const openEditingGuideWindow = () => {
  const guideContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>HTML Editing Guide</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: "Plus Jakarta Sans", "Inter", "Roboto", "Helvetica", "Arial", sans-serif;
              background: #121212;
              color: #e0e0e0;
              line-height: 1.7;
              min-height: 100vh;
            }
            
            .container {
              max-width: 900px;
              margin: 0 auto;
              background: rgba(30, 30, 30, 0.95);
              border: 1px solid rgba(255, 255, 255, 0.05);
              border-radius: 4px;
              min-height: 100vh;
            }
            
            .header {
              padding: 24px 32px;
              border-bottom: 1px solid rgba(255, 255, 255, 0.05);
              background: rgba(18, 18, 18, 0.9);
            }
            
            h1 {
              font-size: 2rem;
              font-weight: 600;
              color: #a0a0a0;
              letter-spacing: -0.01em;
            }
            
            .subtitle {
              margin-top: 8px;
              color: rgba(224, 224, 224, 0.75);
              font-size: 0.875rem;
              font-weight: 400;
            }
            
            .content {
              padding: 32px;
            }
            
            .section {
              margin-bottom: 32px;
              background: rgba(35, 35, 35, 0.4);
              border: 1px solid rgba(255, 255, 255, 0.05);
              border-radius: 4px;
              padding: 24px;
              transition: all 0.2s ease;
            }
            
            h2 {
              font-size: 1.3rem;
              font-weight: 500;
              color: #c0c0c0;
              margin-bottom: 16px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            
            .icon {
              width: 20px;
              height: 20px;
              background: rgba(160, 160, 160, 0.15);
              border-radius: 4px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 12px;
            }
            
            code {
              background: rgba(45, 45, 45, 0.8);
              color: #a0a0a0;
              padding: 4px 8px;
              border-radius: 4px;
              font-family: "Monaco", "Consolas", "SF Mono", monospace;
              font-size: 0.875rem;
              border: 1px solid rgba(255, 255, 255, 0.08);
              letter-spacing: 0.01em;
            }
            
            .code-block {
              background: rgba(18, 18, 18, 0.8);
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 4px;
              padding: 16px;
              margin: 12px 0;
              overflow-x: auto;
              font-family: "Monaco", "Consolas", "SF Mono", monospace;
              font-size: 0.875rem;
              color: #c0c0c0;
            }
            
            ul {
              list-style: none;
            }
            
            li {
              margin-bottom: 12px;
              padding-left: 20px;
              position: relative;
              color: rgba(224, 224, 224, 0.9);
            }
            
            li::before {
              content: "•";
              color: rgba(160, 160, 160, 0.6);
              position: absolute;
              left: 0;
              font-weight: bold;
            }
            
            .tip {
              background: rgba(160, 160, 160, 0.08);
              border-left: 3px solid rgba(160, 160, 160, 0.3);
              padding: 12px 16px;
              margin: 16px 0;
              border-radius: 0 4px 4px 0;
              font-size: 0.875rem;
            }
            
            .tip-title {
              font-weight: 500;
              color: #c0c0c0;
              margin-bottom: 4px;
            }
            
            .grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
              gap: 24px;
              margin-top: 24px;
            }
            
            @media (max-width: 768px) {
              .container {
                border-radius: 0;
                border-left: none;
                border-right: none;
              }
              
              .header, .content {
                padding: 20px;
              }
              
              .section {
                padding: 16px;
              }
              
              .grid {
                grid-template-columns: 1fr;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>HTML Editing Guide</h1>
              <div class="subtitle">Complete reference for creating rich content</div>
            </div>
            
            <div class="content">
              <div class="section" style="background: rgba(96, 96, 96, 0.1); border-color: rgba(160, 160, 160, 0.2);">
                <h2><span class="icon">ℹ️</span>Important Info</h2>
                <div class="tip" style="margin: 0 0 16px 0; background: rgba(107, 155, 118, 0.08); border-left-color: rgba(107, 155, 118, 0.4);">
                  <div class="tip-title">💡 Line Break Reminder</div>
                  Remember: Line breaks in HTML require the <code>&lt;br&gt;</code> tag. Simply pressing Enter in your text won't create a new line in the final output.
                </div>
                <div class="tip" style="margin: 0 0 16px 0; background: rgba(212, 160, 86, 0.08); border-left-color: rgba(212, 160, 86, 0.4);">
                  <div class="tip-title">📐 Media Placement Tip</div>
                  <strong>Important:</strong> Content placed after images or iframes may not display properly. Always place images, videos, and iframes at the <strong>end</strong> of your content to ensure all text appears correctly.
                </div>
                <div class="tip" style="margin: 0; background: rgba(207, 102, 121, 0.12); border-left-color: rgba(207, 102, 121, 0.6);">
                  <div class="tip-title">⚠️ Content Moderation Policy</div>
                  <strong>WARNING:</strong> This platform employs automated content filtering systems. Any content deemed inappropriate, harmful, or violating community standards will result in <strong>immediate account suspension</strong>. Repeated violations may lead to permanent ban. Review all content carefully before publishing.
                </div>
              </div>

              <div class="section">
                <h2><span class="icon">T</span>Text Formatting</h2>
                <ul>
                  <li><code>&lt;strong&gt;important text&lt;/strong&gt;</code> - Important/bold text (semantic)</li>
                  <li><code>&lt;em&gt;emphasized text&lt;/em&gt;</code> - Emphasized/italic text (semantic)</li>
                  <li><code>&lt;b&gt;bold text&lt;/b&gt;</code> - Bold text (visual only)</li>
                  <li><code>&lt;i&gt;italic text&lt;/i&gt;</code> - Italic text (visual only)</li>
                  <li><code>&lt;u&gt;underlined text&lt;/u&gt;</code> - Underlined text</li>
                  <li><code>&lt;s&gt;strikethrough&lt;/s&gt;</code> - Strikethrough text</li>
                  <li><code>&lt;sup&gt;superscript&lt;/sup&gt;</code> - Superscript (e.g., x²)</li>
                  <li><code>&lt;sub&gt;subscript&lt;/sub&gt;</code> - Subscript (e.g., H₂O)</li>
                </ul>
              </div>

              <div class="section">
                <h2><span class="icon">📐</span>Structure & Layout</h2>
                <ul>
                  <li><code>&lt;br&gt;</code> - Single line break</li>
                  <li><code>&lt;hr&gt;</code> - Horizontal divider line</li>
                </ul>
              </div>

              <div class="section">
                <h2><span class="icon">📋</span>Lists & Organization</h2>
                <ul>
                  <li><strong>Unordered List (bullets):</strong></li>
                </ul>
                <div class="code-block">&lt;ul&gt;
  &lt;li&gt;First item&lt;/li&gt;
  &lt;li&gt;Second item
    &lt;ul&gt;
      &lt;li&gt;Nested item&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/li&gt;
  &lt;li&gt;Third item&lt;/li&gt;
&lt;/ul&gt;</div>
                <ul>
                  <li><strong>Ordered List (numbers):</strong></li>
                </ul>
                <div class="code-block">&lt;ol&gt;
  &lt;li&gt;Step one&lt;/li&gt;
  &lt;li&gt;Step two&lt;/li&gt;
  &lt;li&gt;Step three&lt;/li&gt;
&lt;/ol&gt;</div>
                <ul>
                  <li><strong>Description List:</strong></li>
                </ul>
                <div class="code-block">&lt;dl&gt;
  &lt;dt&gt;Term&lt;/dt&gt;
  &lt;dd&gt;Definition or description&lt;/dd&gt;
&lt;/dl&gt;</div>
                <div class="tip">
                  <div class="tip-title">📝 List Styling Tip</div>
                  Use <code>style="list-style-type: none;"</code> to remove bullets, or <code>list-style-type: disc/circle/square;</code> for different bullet styles.
                </div>
              </div>

              <div class="section">
                <h2><span class="icon">🔗</span>Links & Navigation</h2>
                <ul>
                  <li><code>&lt;a onclick="window.launchURL('https://example.com')" &gt;External Link&lt;/a&gt;</code></li>
                </ul>
                <div class="tip">
                  <div class="tip-title">🔒 Security Note</div>
                  Always use <code>window.launchURL()</code> for external links to ensure proper security handling and prevent XSS attacks.
                </div>
              </div>

              <div class="section">
                <h2><span class="icon">🖼️</span>Images & Media</h2>
                <ul>
                  <li><code>&lt;img src="image.jpg" alt="Description"&gt;</code></li>
                </ul>
                <ul>
                  <li><strong>Video/Iframe:</strong></li>
                </ul>
                <div class="code-block">&lt;iframe src="https://youtube.com/embed/VIDEO_ID"&gt;&lt;/iframe&gt;</div>
                <div class="tip">
                  <div class="tip-title">📱 Responsive Tip</div>
                  Iframes and images automatically get their size set in the launcher. Iframes automatically get an aspect ratio of 16:9.
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

  const newWindow = window.open(
    "",
    "_blank",
    "width=900,height=700,scrollbars=yes,resizable=yes"
  );
  if (newWindow) {
    newWindow.document.write(guideContent);
    newWindow.document.close();
  }
};
