import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SelectField, TextField } from "@/components/shared/form-field";
import { Panel } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useFinora } from "@/context/finora-store";
import { NOTIFICATION_CATEGORIES } from "@/data/notifications";
import { LANGUAGES } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { validateProfile } from "@/lib/validation";

const ROLES = [
  "Bank Administrator",
  "Financial Analyst",
  "Relationship Manager",
  "Operations Manager",
];
const THEMES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
];

export function SettingsScreen() {
  const { settings, updateSettings, resetDemo } = useFinora();
  const [draft, setDraft] = useState({
    name: settings.name,
    email: settings.email,
    role: settings.role,
    notifications: settings.notifications,
  });
  const [errors, setErrors] = useState({});
  const [resetting, setResetting] = useState(false);
  const isDirty =
    draft.name !== settings.name ||
    draft.email !== settings.email ||
    draft.role !== settings.role ||
    NOTIFICATION_CATEGORIES.some(
      ({ id }) => draft.notifications[id] !== settings.notifications[id],
    );

  const field = (key) => ({
    id: `profile-${key}`,
    value: draft[key],
    error: errors[key],
    onChange: (value) => {
      setDraft((previous) => ({ ...previous, [key]: value }));
      setErrors((previous) => ({ ...previous, [key]: undefined }));
    },
  });

  function handleSave(event) {
    event.preventDefault();
    const found = validateProfile(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    const saved = { ...draft, name: draft.name.trim(), email: draft.email.trim() };
    updateSettings(saved);
    setDraft(saved);
    toast.success("Settings saved");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Your profile, alerts and display preferences." />
      <Panel title="Appearance and language" description="Changes apply straight away.">
        <div className="grid gap-5 p-4 sm:grid-cols-2 md:p-5">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Theme</legend>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={settings.theme === id}
                  onClick={() => updateSettings({ theme: id })}
                  className={cn(
                    "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors hover:bg-accent",
                    settings.theme === id &&
                      "border-primary bg-primary/10 text-primary-text hover:bg-primary/10",
                  )}
                >
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <SelectField
              id="language"
              label="Language"
              value={settings.language}
              options={LANGUAGES}
              onChange={(language) => updateSettings({ language })}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Hindi covers the menu and main headings. Records and forms stay in English.
            </p>
          </div>
        </div>
      </Panel>
      <form onSubmit={handleSave} noValidate className="space-y-6">
        <Panel title="Admin profile">
          <div className="grid gap-5 p-4 sm:grid-cols-2 md:p-5">
            <TextField label="Name" autoComplete="name" {...field("name")} />
            <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
            <SelectField label="Role" options={ROLES} {...field("role")} />
          </div>
        </Panel>
        <Panel title="Notifications" description="Choose what appears in the bell menu.">
          <ul className="mt-3 divide-y border-t">
            {NOTIFICATION_CATEGORIES.map(({ id, label, hint }) => (
              <li key={id} className="flex items-center justify-between gap-4 px-4 py-3.5 md:px-5">
                <div>
                  <Label htmlFor={`notify-${id}`}>{label}</Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
                </div>
                <Switch
                  id={`notify-${id}`}
                  checked={draft.notifications[id]}
                  onCheckedChange={(checked) =>
                    setDraft((previous) => ({
                      ...previous,
                      notifications: { ...previous.notifications, [id]: checked },
                    }))
                  }
                />
              </li>
            ))}
          </ul>
        </Panel>
        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted-foreground">Unsaved changes</p>}
          <Button type="submit" className="h-10" disabled={!isDirty}>
            Save settings
          </Button>
        </div>
      </form>
      <Panel
        title="Demo data"
        description="Remove added customers and transactions, and undo loan and account decisions."
        className="pb-5"
        action={
          <Button variant="outline" onClick={() => setResetting(true)}>
            Reset demo data
          </Button>
        }
      />
      <ConfirmDialog
        open={resetting}
        onOpenChange={setResetting}
        title="Reset demo data?"
        description="Everything you added or changed goes back to the start. Your settings stay."
        confirmLabel="Reset data"
        destructive
        onConfirm={() => {
          resetDemo();
          toast.success("Demo data reset");
        }}
      />
    </div>
  );
}
