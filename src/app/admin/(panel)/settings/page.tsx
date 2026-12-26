import Link from "next/link";
import { Suspense } from "react";
import { MAX_LEAD_HOURS, parseLeadHours } from "@/lib/lead-time";
import { requireSection } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { cashEnabled } from "@/lib/cash";
import {
  savePolicySettings, saveBankSettings, saveCashSetting,
  savePricingSettings,
  saveSettings, saveLegalSettings,
} from "../../actions";
import { SETTING_KEYS, SETTING_LABELS } from "@/lib/settings-keys";
import { TOURISM_CATEGORIES } from "@/lib/legal-keys";
import { ActionForm } from "@/components/admin/action-form";
import { Card, Field, PageHeader, Skeleton } from "@/components/admin/ui";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="الإعدادات" />
      <Suspense fallback={<Skeleton h="h-[600px]" />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireSection("settings");
  const values = await getSettings();
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px] items-start">
      <div className="space-y-8 min-w-0">
        <Card className="p-6" data-testid="legal-settings">
          <h2 className="font-semibold mb-1">البيانات النظامية (وزارة السياحة ووزارة التجارة)</h2>
          <p className="text-sm text-muted mb-4">
            تظهر أعلى الموقع وأسفله وفي الصفحة الرئيسية وعلى الفواتير والسندات. اكتبها كما هي في الترخيص، والحقل الفارغ لا يظهر.
          </p>
          <ActionForm action={saveLegalSettings} submitLabel="حفظ البيانات النظامية">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="الاسم التجاري (عربي)" hint="كما هو في السجل التجاري. فارغ = اسم الموقع">
                <input name="trade_name_ar" defaultValue={values.trade_name_ar ?? ""} maxLength={150} className="field" />
              </Field>
              <Field label="الاسم التجاري (إنجليزي)">
                <input name="trade_name_en" defaultValue={values.trade_name_en ?? ""} maxLength={150} dir="ltr" className="field text-start" />
              </Field>
              <Field label="رقم ترخيص وزارة السياحة" hint="اتركه فارغًا إلى أن يصدر الترخيص">
                <input name="tourism_license" defaultValue={values.tourism_license ?? ""} maxLength={40} dir="ltr" className="field tabular text-start" />
              </Field>
              <Field label="فئة ترخيص السياحة" hint="خدمات النقل والاستقبال والتوديع ضمن فئة «عام»">
                <select name="tourism_category" defaultValue={values.tourism_category ?? ""} className="field">
                  <option value="">اختر الفئة</option>
                  {Object.entries(TOURISM_CATEGORIES).map(([k, c]) => (
                    <option key={k} value={k}>
                      {c.ar}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="رقم ترخيص الهيئة العامة للنقل (إن وجد)">
                <input name="transport_license" defaultValue={values.transport_license ?? ""} maxLength={40} dir="ltr" className="field tabular text-start" />
              </Field>
              <Field label="رابط شهادة توثيق المتجر الإلكتروني" hint="من المركز السعودي للتنافسية والأعمال">
                <input name="ecommerce_auth_url" type="url" defaultValue={values.ecommerce_auth_url ?? ""} maxLength={300} placeholder="https://" dir="ltr" className="field text-start" />
              </Field>
              <Field label="مدة الرد على الشكوى (عربي)" hint="مثلًا: خلال ٢٤ ساعة. اكتب مدة تلتزم بها">
                <input name="complaint_reply_time_ar" defaultValue={values.complaint_reply_time_ar ?? ""} maxLength={60} className="field" />
              </Field>
              <Field label="مدة الرد على الشكوى (إنجليزي)">
                <input name="complaint_reply_time_en" defaultValue={values.complaint_reply_time_en ?? ""} maxLength={60} dir="ltr" className="field text-start" />
              </Field>
              <Field label="مدة معالجة الشكوى (عربي)" hint="مثلًا: خلال ٥ أيام عمل">
                <input name="complaint_resolve_time_ar" defaultValue={values.complaint_resolve_time_ar ?? ""} maxLength={60} className="field" />
              </Field>
              <Field label="مدة معالجة الشكوى (إنجليزي)">
                <input name="complaint_resolve_time_en" defaultValue={values.complaint_resolve_time_en ?? ""} maxLength={60} dir="ltr" className="field text-start" />
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-1">ضريبة القيمة المضافة والتسعير</h2>
          <p className="text-sm text-muted mb-4">
            الأسعار التي تكتبها في لوحة التحكم دائمًا قبل الضريبة، والضريبة
            تُضاف عند الدفع وتظهر للعميل مفصّلة.
          </p>
          <ActionForm
            action={savePricingSettings}
            submitLabel="حفظ إعدادات الضريبة"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                label="نسبة الضريبة (٪)"
                hint="١٥ في السعودية. اكتب ٠ لإيقاف الضريبة"
              >
                <input
                  name="vat_rate"
                  inputMode="decimal"
                  required
                  defaultValue={values.vat_rate ?? "15"}
                  className="field tabular"
                  dir="ltr"
                />
              </Field>
              <Field
                label="الرقم الضريبي"
                hint="١٥ رقمًا، يظهر في صفحة الحجز وأسفل الموقع"
              >
                <input
                  name="vat_number"
                  inputMode="numeric"
                  maxLength={20}
                  defaultValue={values.vat_number ?? ""}
                  placeholder="3XXXXXXXXXXXXX3"
                  className="field tabular"
                  dir="ltr"
                />
              </Field>
              <label className="flex items-start gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  name="prices_include_vat"
                  defaultChecked={values.prices_include_vat === "1"}
                  className="size-4 mt-1 accent-sign"
                />
                <span>
                  عرض الأسعار شاملة الضريبة في صفحات الموقع
                  <span className="block text-xs text-muted">
                    عند إلغائها تظهر الأسعار قبل الضريبة مع ملاحظة «+ ضريبة
                    ١٥٪»، وتُضاف الضريبة في صفحة الدفع.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  name="distance_pricing"
                  defaultChecked={values.distance_pricing !== "0"}
                  className="size-4 mt-1 accent-sign"
                />
                <span>
                  السماح بالحجز بين أي وجهتين بالتسعير حسب المسافة
                  <span className="block text-xs text-muted">
                    أسعار الكيلومتر لكل سيارة تُضبط من صفحة السيارات. عند
                    الإيقاف يمكن حجز الرحلات الثابتة فقط.
                  </span>
                </span>
              </label>
              <Field
                label="سعر صرف الدولار (اختياري)"
                hint="كم دولار يساوي ريال واحد، مثلًا 0.2667. اتركه فارغًا أو ٠ لإخفاء الدولار من صفحة الحجز."
              >
                <input
                  name="usd_rate"
                  inputMode="decimal"
                  defaultValue={values.usd_rate ?? ""}
                  placeholder="0.2667"
                  className="field w-40 tabular"
                  dir="ltr"
                />
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-1">الحجز بالساعة وسياسة الإلغاء</h2>
          <p className="text-sm text-muted mb-4">
            صفحة الشروط والأحكام تتحدّث تلقائيًا بهذه الأرقام.
          </p>
          <ActionForm action={savePolicySettings} submitLabel="حفظ السياسة">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="flex items-start gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  name="hourly_enabled"
                  defaultChecked={values.hourly_enabled !== "0"}
                  className="size-4 mt-1 accent-sign"
                />
                <span>
                  تفعيل الحجز بالساعة (١٠ / ١٢ / ٢٤ ساعة)
                  <span className="block text-xs text-muted">
                    أسعار الباقات لكل سيارة تُضبط من صفحة السيارات.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 sm:col-span-2">
                <input type="checkbox" name="multi_enabled" defaultChecked={values.multi_enabled !== "0"} className="size-4 mt-1 accent-sign" />
                <span>
                  تفعيل الرحلات المتعددة (من ٢ إلى ٢٠ مشوارًا في حجز واحد)
                  <span className="block text-xs text-muted">السعر مجموع أسعار المراحل: السعر الثابت إن وُجد، وإلا حسب المسافة.</span>
                </span>
              </label>
              <label className="block sm:col-span-2" data-testid="lead-hours">
                <span className="block text-sm font-medium mb-1">أقل مدة بين الحجز وموعد الرحلة (بالساعات)</span>
                <input name="min_lead_hours" type="number" min={0} max={MAX_LEAD_HOURS} required defaultValue={parseLeadHours(values.min_lead_hours)} dir="ltr" className="field w-32 text-start" />
                <span className="block text-xs text-muted mt-1">
                  مثلًا ٦: لو الساعة الحين ١٢ الظهر، أقرب موعد يقدر العميل يحجزه ٦ المغرب. صفر = يحجز لأي وقت قادم.
                </span>
              </label>
              <label className="flex items-start gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  name="cancel_enabled"
                  defaultChecked={values.cancel_enabled !== "0"}
                  className="size-4 mt-1 accent-sign"
                />
                <span>
                  السماح للعميل بإلغاء الحجز من الموقع بعد الدفع
                  <span className="block text-xs text-muted">
                    يؤكد العميل برقم جواله، ويُتاح الإلغاء حتى موعد الاستلام
                    فقط.
                  </span>
                </span>
              </label>
              <Field label="استرداد كامل إذا ألغى قبل الموعد بـ (ساعة)">
                <input
                  name="cancel_full_hours"
                  inputMode="numeric"
                  required
                  defaultValue={values.cancel_full_hours ?? "24"}
                  className="field tabular"
                  dir="ltr"
                />
              </Field>
              <Field
                label="نسبة الاسترداد بعد ذلك (٪)"
                hint="اكتب ٠ لعدم الاسترداد"
              >
                <input
                  name="cancel_partial_percent"
                  inputMode="numeric"
                  required
                  defaultValue={values.cancel_partial_percent ?? "50"}
                  className="field tabular"
                  dir="ltr"
                />
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-1">بوابات الدفع والفوترة الإلكترونية</h2>
          <p className="text-sm text-muted">
            تشغيل وإيقاف بوابة الدفع الإلكتروني ومنصة الفوترة، ومفاتيح كل وحدة، صارت في صفحة{" "}
            <Link href="/admin/integrations" className="text-sign underline">
              بوابات الدفع والفوترة
            </Link>
            .
          </p>
        </Card>

        <Card className="p-6" data-testid="cash-settings">
          <h2 className="font-semibold mb-1">الدفع كاش</h2>
          <p className="text-sm text-muted mb-4">
            يختار العميل «سأدفع كاش للسائق» من صفحة الدفع. الحجز يُسجّل وتقدر تسند السائق، ولما يستلم السائق المبلغ يضغط «استلمت المبلغ كاش» (أو أنت من صفحة الحجز) ويوصل العميل سند الصرف.
          </p>
          <ActionForm action={saveCashSetting} submitLabel="حفظ">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="cash_enabled" defaultChecked={cashEnabled(values)} className="size-4 accent-sign" />
              تفعيل الدفع كاش
            </label>
          </ActionForm>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-1">طرق الدفع</h2>
          <p className="text-sm text-muted mb-4">
            يرى العميل في صفحة الدفع التحويل البنكي إذا فعّلته هنا، والدفع النقدي إذا فعّلته. بعد وصول التحويل افتح الحجز واضغط «تأكيد استلام التحويل».
          </p>
          <ActionForm action={saveBankSettings} submitLabel="حفظ بيانات التحويل">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="flex items-start gap-2 sm:col-span-2">
                <input type="checkbox" name="bank_enabled" defaultChecked={values.bank_enabled === "1"} className="size-4 mt-1 accent-sign" />
                <span>تفعيل الدفع بالتحويل البنكي</span>
              </label>
              <Field label="اسم البنك">
                <input name="bank_name" maxLength={100} defaultValue={values.bank_name ?? ""} className="field" />
              </Field>
              <Field label="اسم صاحب الحساب">
                <input name="bank_account_name" maxLength={150} defaultValue={values.bank_account_name ?? ""} className="field" />
              </Field>
              <Field label="رقم الآيبان (IBAN)" hint="مثل SA0380000000608010167519">
                <input name="bank_iban" maxLength={40} defaultValue={values.bank_iban ?? ""} className="field tabular" dir="ltr" />
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">بيانات التواصل والتنبيهات</h2>
          <ActionForm action={saveSettings} submitLabel="حفظ الإعدادات">
            <div className="grid sm:grid-cols-2 gap-4">
              {SETTING_KEYS.map((k) => {
                const meta = SETTING_LABELS[k];
                const long = k.startsWith("notice") || k.startsWith("address");
                return (
                  <Field
                    key={k}
                    label={meta.label}
                    hint={meta.hint}
                    className={long ? "sm:col-span-2" : ""}
                  >
                    <input
                      name={k}
                      defaultValue={values[k] ?? ""}
                      dir={meta.ltr ? "ltr" : undefined}
                      className="field text-start"
                    />
                  </Field>
                );
              })}
            </div>
          </ActionForm>
        </Card>
      </div>

    </div>
  );
}
