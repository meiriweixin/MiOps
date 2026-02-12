-- Add sql_query column to store the original SQL used to generate features
ALTER TABLE public."MiopsWX_custom_features"
  ADD COLUMN sql_query TEXT NOT NULL DEFAULT '';

-- Allow authenticated users to delete their own features only
CREATE POLICY "MiopsWX_delete_own_custom_features"
  ON public."MiopsWX_custom_features"
  FOR DELETE TO authenticated
  USING (submitted_by = (auth.jwt() ->> 'email'));
