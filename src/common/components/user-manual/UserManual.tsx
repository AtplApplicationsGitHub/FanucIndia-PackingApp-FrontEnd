"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Box, Button, Chip, Divider, InputAdornment, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight,
  CircleHelp, ClipboardList, ExternalLink, Package, Printer, Search,
} from "lucide-react";
import { getManualTopics, type ManualFigure, type ManualRole, type ManualSection } from "./manualContent";

const brand = "#FFD400";

function Figure({ figure }: { figure: ManualFigure }) {
  return (
    <Paper variant="outlined" component="figure" sx={{ m: 0, p: 0, borderRadius: 2, minWidth: 0, overflow: "hidden", alignSelf: "start" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ px: 2, py: 1.25, bgcolor: "action.hover", borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="subtitle2" fontWeight={700}>{figure.title}</Typography>
        <Typography variant="caption" color="text.secondary">Illustration</Typography>
      </Stack>
      <Box sx={{ p: 1.5 }}>
        {figure.flow && (
          <Stack direction={{ xs: "column", sm: "row", lg: "column", xl: "row" }} gap={0.75} alignItems="center" justifyContent="center">
            {figure.flow.map((label, index) => (
              <Stack key={label} direction={{ xs: "column", sm: "row", lg: "column", xl: "row" }} alignItems="center" gap={0.75} sx={{ flex: 1, width: { xs: "100%", sm: "auto", lg: "100%", xl: "auto" } }}>
                {index > 0 && <ArrowRight size={15} aria-hidden style={{ flexShrink: 0 }} />}
                <Box sx={{ flex: 1, width: "100%", px: 1, py: 1.25, border: 1, borderColor: "divider", bgcolor: index === figure.flow!.length - 1 ? "action.selected" : "background.default", borderRadius: 1, textAlign: "center" }}>
                  <Typography variant="caption" fontWeight={700} sx={{ display: "block" }}>{label}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
        {figure.columns && figure.rows && (
          <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 1 }}>
            <Table size="small" aria-label={figure.title}>
              <TableHead><TableRow>
                {figure.columns.map((heading) => <TableCell key={heading} sx={{ bgcolor: brand, color: "#242424", fontSize: 11, lineHeight: 1.35, fontWeight: 800, px: 1, py: 1.1 }}>{heading}</TableCell>)}
              </TableRow></TableHead>
              <TableBody>
                {figure.rows.map((row, index) => (
                  <TableRow key={index} sx={{ bgcolor: index % 2 === 0 ? alpha(brand, 0.12) : "background.paper", "&:last-child td": { borderBottom: 0 } }}>
                    {row.map((value, cell) => <TableCell key={cell} sx={{ fontSize: 12, px: 1, py: 1, lineHeight: 1.5, overflowWrap: "anywhere", minWidth: 36 }}>{value || "—"}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {figure.action && <Box sx={{ mt: 1.5, py: 0.9, px: 1.25, bgcolor: "action.hover", borderRadius: 1, borderLeft: "3px solid", borderColor: brand }}><Typography variant="caption" fontWeight={700}>{figure.action}</Typography></Box>}
        <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5, lineHeight: 1.6 }}>{figure.caption}</Typography>
      </Box>
    </Paper>
  );
}

function WorkflowSection({ section }: { section: ManualSection }) {
  return (
    <Box component="section" id={section.id} sx={{ scrollMarginTop: "100px", py: 3, "&:first-of-type": { pt: 0 } }}>
      <Typography component="h2" variant="h6" fontWeight={750} sx={{ mb: 2, fontSize: 18 }}>{section.title}</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: section.figure ? { xs: "minmax(0, 1fr)", lg: "minmax(0, 1.15fr) minmax(0, 1fr)" } : "minmax(0, 1fr)", gap: 2.5, alignItems: "start" }}>
        <Box component="ol" sx={{ m: 0, pl: 0, listStyle: "none", display: "grid", gap: 1.5 }}>
          {section.steps.map((step, index) => (
            <Box component="li" key={index} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
              <Box aria-hidden sx={{ bgcolor: alpha(brand, 0.19), border: "1px solid", borderColor: alpha(brand, 0.7), color: "text.primary", borderRadius: 1.25, width: 28, height: 28, flexShrink: 0, display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800 }}>{index + 1}</Box>
              <Typography variant="body2" sx={{ lineHeight: 1.8 }}>{step}</Typography>
            </Box>
          ))}
        </Box>
        {section.figure && <Figure figure={section.figure} />}
      </Box>
      {section.note && <Box sx={{ mt: 2, p: 1.5, bgcolor: "action.hover", borderRadius: 1.5, display: "flex", gap: 1.25 }}><Box sx={{ mt: 0.1, flexShrink: 0, color: "text.secondary" }}><CircleHelp size={17} /></Box><Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>{section.note}</Typography></Box>}
    </Box>
  );
}

export default function UserManual({ role }: { role: ManualRole }) {
  const topics = useMemo(() => getManualTopics(role), [role]);
  const [activeId, setActiveId] = useState(topics[0].id);
  const [query, setQuery] = useState("");
  const topic = topics.find((item) => item.id === activeId) ?? topics[0];
  const groups = [...new Set(topics.map((item) => item.group))];
  const currentIndex = topics.indexOf(topic);
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = tokens.length ? topics.flatMap((item) => {
    const matches = (content: string) => tokens.every((token) => content.toLowerCase().includes(token));
    const intro = [item.title, item.description, item.path, ...item.prerequisites].join(" ");
    const sections = item.sections.filter((section) => matches([item.title, section.title, ...section.steps, section.note ?? "", section.figure?.caption ?? "", ...(section.figure?.columns ?? [])].join(" ")));
    return [
      ...(matches(intro) ? [{ topic: item, section: undefined }] : []),
      ...sections.map((section) => ({ topic: item, section })),
    ];
  }) : [];

  const openTopic = (id: string, sectionId?: string) => {
    setActiveId(id);
    setQuery("");
    // Wait for the selected article to render before scrolling to its section.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (sectionId) document.getElementById(sectionId)?.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: 0 });
    }));
  };
  const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", color: "text.primary" }}>
      <Box component="header" sx={{ position: "sticky", top: 0, zIndex: 10, bgcolor: "background.paper", borderBottom: 1, borderColor: "divider", borderTop: "4px solid", borderTopColor: brand }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ maxWidth: 1510, mx: "auto", px: { xs: 2, md: 4 }, py: 1.5 }}>
          <Stack direction="row" alignItems="center" gap={1.4} minWidth={0}>
            <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: 1.5, display: "grid", placeItems: "center", bgcolor: brand, color: "#232323" }}><BookOpen size={23} /></Box>
            <Box minWidth={0}>
              <Typography component="h1" variant="h6" sx={{ fontWeight: 800, lineHeight: 1.15 }}>User Manual</Typography>
              <Typography variant="caption" color="text.secondary">FANUC India · {role === "ADMIN" ? "Admin" : "Sales"}</Typography>
            </Box>
          </Stack>
          <Button component={Link} href={role === "ADMIN" ? "/admin/dashboard" : "/sales/dashboard"} size="small" variant="outlined" color="inherit" startIcon={<ArrowLeft size={16} />} sx={{ flexShrink: 0, textTransform: "none", borderColor: "divider", borderRadius: 1.5 }}>
            Dashboard
          </Button>
        </Stack>
      </Box>

      <Box sx={{ maxWidth: 1510, mx: "auto", px: { xs: 2, md: 4 }, py: { xs: 2, md: 3.5 }, display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "260px minmax(0, 1fr)" }, alignItems: "start", gap: { xs: 2, md: 3 } }}>
        <Paper component="aside" variant="outlined" sx={{ p: 1.75, borderRadius: 2, position: { md: "sticky" }, top: { md: 94 }, maxHeight: { md: "calc(100vh - 115px)" }, overflowY: "auto" }}>
          <TextField size="small" fullWidth placeholder="Search the manual" value={query} onChange={(event) => setQuery(event.target.value)} slotProps={{ htmlInput: { "aria-label": "Search the user manual" }, input: { startAdornment: <InputAdornment position="start"><Search size={17} /></InputAdornment> } }} />
          {tokens.length > 0 ? (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>{results.length} search result{results.length !== 1 ? "s" : ""}</Typography>
              {results.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>No matching topics. Try a term such as print, reserve or Excel.</Typography>}
              {results.map(({ topic: item, section }) => (
                <Button key={item.id + (section?.id ?? "")} fullWidth color="inherit" onClick={() => openTopic(item.id, section?.id)} sx={{ mt: 0.5, justifyContent: "flex-start", textAlign: "left", textTransform: "none", px: 1, py: 1, display: "block", lineHeight: 1.4 }}>
                  <Typography variant="body2" fontWeight={700}>{section?.title ?? item.title}</Typography>
                  {section && <Typography variant="caption" color="text.secondary">{item.title}</Typography>}
                </Button>
              ))}
            </Box>
          ) : (
            <Box component="nav" aria-label="Manual topics">
              {groups.map((group) => (
                <Box key={group} sx={{ mt: 2.25 }}>
                  <Stack direction="row" gap={0.8} alignItems="center" sx={{ px: 1, mb: 0.75, color: "text.secondary" }}>
                    {group === "Audit workflows" ? <ClipboardList size={15} /> : group === "Label printing" ? <Printer size={15} /> : <Package size={15} />}
                    <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase" }}>{group}</Typography>
                  </Stack>
                  {topics.filter((item) => item.group === group).map((item) => (
                    <Button key={item.id} fullWidth color="inherit" aria-current={topic.id === item.id ? "page" : undefined} onClick={() => openTopic(item.id)} sx={{ justifyContent: "space-between", gap: 0.75, textAlign: "left", fontSize: 13, lineHeight: 1.45, fontWeight: topic.id === item.id ? 750 : 500, textTransform: "none", borderRadius: 1.25, px: 1.2, py: 1.1, mb: 0.25, borderLeft: "3px solid", borderLeftColor: topic.id === item.id ? brand : "transparent", bgcolor: topic.id === item.id ? alpha(brand, 0.18) : "transparent", "&:hover": { bgcolor: alpha(brand, 0.12) } }}>
                      {item.title}
                      {topic.id === item.id && <ChevronRight size={16} style={{ flexShrink: 0 }} />}
                    </Button>
                  ))}
                </Box>
              ))}
            </Box>
          )}
        </Paper>

        <Paper component="main" variant="outlined" sx={{ minWidth: 0, p: { xs: 2, sm: 3, lg: 4 }, borderRadius: 2 }}>
          <Box sx={{ pb: 2.5, borderBottom: 1, borderColor: "divider" }}>
            <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" gap={1.5}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">{topic.group} / {topic.title}</Typography>
              <Button component={Link} href={topic.href} endIcon={<ExternalLink size={15} />} size="small" variant="contained" sx={{ bgcolor: brand, color: "#222", boxShadow: "none", fontWeight: 750, textTransform: "none", "&:hover": { bgcolor: "#e8c300", boxShadow: "none" } }}>Open module</Button>
            </Stack>
            <Typography component="h2" sx={{ fontSize: { xs: 25, sm: 31 }, fontWeight: 800, lineHeight: 1.25, mt: 1.5, letterSpacing: "-0.5px" }}>{topic.title}</Typography>
            <Typography color="text.secondary" variant="body1" sx={{ mt: 1, lineHeight: 1.7, maxWidth: 850 }}>{topic.description}</Typography>
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" sx={{ mt: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>Navigate to</Typography>
              <Chip size="small" label={topic.path} sx={{ fontWeight: 650, borderRadius: 1, maxWidth: "100%", height: "auto", py: 0.5, "& .MuiChip-label": { whiteSpace: "normal" } }} />
            </Stack>
          </Box>
          <Box sx={{ mt: 2.5, p: { xs: 1.5, sm: 2 }, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "action.hover" }}>
            <Typography component="h2" variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>Before you begin</Typography>
            <Stack gap={0.8}>
              {topic.prerequisites.map((item) => <Stack key={item} direction="row" alignItems="flex-start" gap={1}><Box sx={{ flexShrink: 0, color: "success.main", mt: 0.25 }}><CheckCircle2 size={16} /></Box><Typography variant="body2" sx={{ lineHeight: 1.65 }}>{item}</Typography></Stack>)}
            </Stack>
          </Box>
          <Box component="nav" aria-label="On this page" sx={{ mt: 2.5, mb: 3 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={750}>ON THIS PAGE</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 0.75 }}>
              {topic.sections.map((section) => <Chip key={section.id} label={section.title} size="small" variant="outlined" clickable onClick={() => jumpTo(section.id)} sx={{ borderRadius: 1, height: "auto", py: 0.5, "& .MuiChip-label": { whiteSpace: "normal" } }} />)}
            </Stack>
          </Box>
          {topic.sections.map((section, index) => <Box key={topic.id + section.id}>{index > 0 && <Divider />}<WorkflowSection section={section} /></Box>)}
          {topic.related && (
            <Box sx={{ mt: 1, pt: 2, borderTop: 1, borderColor: "divider" }}>
              <Typography variant="subtitle2" fontWeight={700}>Related guides</Typography>
              <Stack direction="row" gap={1} flexWrap="wrap" mt={1}>
                {topic.related.map((id) => {
                  const related = topics.find((item) => item.id === id);
                  return related ? <Button key={id} size="small" color="inherit" variant="outlined" onClick={() => openTopic(id)} endIcon={<ChevronRight size={15} />} sx={{ textTransform: "none", borderColor: "divider" }}>{related.title}</Button> : null;
                })}
              </Stack>
            </Box>
          )}
          {topics.length > 1 && <Stack direction="row" justifyContent="space-between" gap={1} sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
            <Box>{currentIndex > 0 && <Button color="inherit" size="small" startIcon={<ArrowLeft size={15} />} onClick={() => openTopic(topics[currentIndex - 1].id)} sx={{ textTransform: "none", textAlign: "left" }}>{topics[currentIndex - 1].title}</Button>}</Box>
            <Box>{currentIndex < topics.length - 1 && <Button color="inherit" size="small" endIcon={<ArrowRight size={15} />} onClick={() => openTopic(topics[currentIndex + 1].id)} sx={{ textTransform: "none", textAlign: "right" }}>{topics[currentIndex + 1].title}</Button>}</Box>
          </Stack>}
        </Paper>
      </Box>
    </Box>
  );
}
