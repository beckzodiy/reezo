"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { BIO_LENGTH, joinName, NAME_LENGTH, splitName } from "@/lib/profile";
import { Dots } from "../ui";
import { useClose, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, GlassButton, Group, Icon, LinkRow, Row, Tile } from "./parts";
import { COLOR_NAMES, formatPhone, P } from "./texts";

const E = P.editing;

export default function EditScreen() {
  const { me, isPremium, change, choosePhoto, addPhone, removePhone, open } = useProfileApp();
  const close = useClose();
  const [names, setNames] = useState(() => splitName(me.name));
  const [bio, setBio] = useState(me.bio);
  const [isSaving, setSaving] = useState(false);

  const save = async () => {
    const name = joinName(names.first.trim(), names.last.trim());
    // A name from Telegram can be longer than one from here, so it stays as it is if only the bio is new
    const changes = { ...(name !== me.name && { name }), ...(bio.trim() !== me.bio && { bio: bio.trim() }) };
    setSaving(true);
    const isSaved = Object.keys(changes).length === 0 || (await change(changes));
    setSaving(false);
    if (isSaved) close();
  };

  return (
    <Page
      title={E.title}
      isTitleLate
      left={<GlassButton icon="x" aria-label={P.cancel} onClick={close} />}
      right={
        <GlassButton onClick={save} disabled={!names.first.trim() || isSaving} className="font-semibold">
          {isSaving ? <Dots /> : P.done}
        </GlassButton>
      }
    >
      <div className="-mt-[2.625rem] mb-5 flex flex-col items-center">
        <button type="button" onClick={choosePhoto} aria-label={E.newPhoto} className="relative overflow-hidden rounded-full">
          {/* No letter, because the camera is there */}
          <Avatar name=" " photoUrl={me.photoUrl} className="h-[6.25rem] w-[6.25rem]" />
          <span className="absolute inset-0 grid place-items-center bg-[rgba(8,12,20,0.38)] text-white">
            <Icon name="camera" size={34} />
          </span>
        </button>
        <button type="button" onClick={choosePhoto} className="h-11 px-4 text-[var(--pf-blue)]">
          {E.newPhoto}
        </button>
      </div>

      <Group note={E.nameNote}>
        {(["first", "last"] as const).map((part) => (
          <div key={part} className="pf-row">
            <input
              type="text"
              value={names[part]}
              onChange={(event) => setNames({ ...names, [part]: event.target.value })}
              placeholder={E[part]}
              aria-label={E[part]}
              maxLength={NAME_LENGTH}
              autoComplete="off"
              className="pf-field"
            />
          </div>
        ))}
      </Group>
      <Group note={E.bioNote}>
        <div className="pf-row">
          <input
            type="text"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder={E.bio}
            aria-label={E.bio}
            maxLength={BIO_LENGTH}
            autoComplete="off"
            className="pf-field"
          />
          <span className="text-sm text-[var(--pf-soft)]">{BIO_LENGTH - bio.length}</span>
        </div>
      </Group>
      <Group note={E.phoneNote}>
        {me.phone ? (
          <>
            <Row lead={<Tile icon="phone" color="green" />} label={E.phone}>
              <span className="pf-value">{formatPhone(me.phone)}</span>
            </Row>
            <ActionRow icon="trash" label={E.removePhone} onClick={removePhone} className="!text-[var(--pf-red)]" />
          </>
        ) : (
          <LinkRow icon="phone" color="green" label={E.addPhone} onClick={addPhone} />
        )}
      </Group>
      <Group>
        <LinkRow
          icon="palette"
          color="sky"
          label={P.look.title}
          value={isPremium && me.color ? COLOR_NAMES[me.color] : undefined}
          onClick={() => open({ name: isPremium ? "look" : "premium" })}
        />
      </Group>
    </Page>
  );
}
